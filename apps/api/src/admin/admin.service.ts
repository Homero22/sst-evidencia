import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, SelectQueryBuilder } from 'typeorm';
import { ListQuery, Page, like, sortBy } from '../common/list-query';
import { AttemptAnswer } from '../entities/attempt-answer.entity';
import { Attempt } from '../entities/attempt.entity';
import { Certificate } from '../entities/certificate.entity';
import { Scenario } from '../entities/scenario.entity';
import { Training } from '../entities/training.entity';
import { Worker } from '../entities/worker.entity';
import { BADGES, badgeList } from '../training/badges';
import { AttemptListQuery } from './admin.dto';

const csv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const STATUS: Record<string, string> = { passed: 'Aprobado', failed: 'No aprobado', in_progress: 'En curso' };

/**
 * Listados del panel. Regla de aislamiento: cada consulta filtra por organizationId en la tabla
 * principal y en cada tabla unida, aunque la unión ya sea por id.
 */
@Injectable()
export class AdminService {
  constructor(@InjectDataSource() private ds: DataSource) {}

  private async page<T>(qb: SelectQueryBuilder<any>, countQb: SelectQueryBuilder<any>, q: ListQuery): Promise<Page<T>> {
    const total = await countQb.getCount();
    const items = await qb.offset((q.page - 1) * q.pageSize).limit(q.pageSize).getRawMany();
    return { items, total, page: q.page, pageSize: q.pageSize };
  }

  // ---------- trabajadores ----------
  async workers(org: string, q: ListQuery) {
    const base = () => {
      const qb = this.ds.getRepository(Worker).createQueryBuilder('w').where('w."organizationId" = :org', { org });
      if (q.q) qb.andWhere('(w."fullName" ILIKE :q OR w.cedula ILIKE :q)', { q: like(q.q) });
      return qb;
    };
    const order = sortBy({ fullName: 'w."fullName"', createdAt: 'w."createdAt"', lastActivity: '"lastActivity"' }, q.sort, 'createdAt');
    const qb = base()
      .leftJoin(Attempt, 'a', 'a."workerId" = w.id AND a."organizationId" = :org')
      .select(['w.id AS id', 'w.cedula AS cedula', 'w."fullName" AS "fullName"', 'w."createdAt" AS "createdAt"'])
      .addSelect('count(a.id)::int', 'attempts')
      .addSelect(`count(a.id) FILTER (WHERE a.status = 'passed')::int`, 'passed')
      .addSelect('max(coalesce(a."completedAt", a."startedAt"))', 'lastActivity')
      .groupBy('w.id')
      .orderBy(order, q.dir === 'asc' ? 'ASC' : 'DESC', 'NULLS LAST');
    return this.page(qb, base(), q);
  }

  // ---------- intentos / resultados ----------
  private attemptsBase(org: string, q: AttemptListQuery) {
    const qb = this.ds.getRepository(Attempt).createQueryBuilder('a')
      .innerJoin(Worker, 'w', 'w.id = a."workerId" AND w."organizationId" = :org')
      .innerJoin(Training, 't', 't.id = a."trainingId" AND t."organizationId" = :org')
      .leftJoin(Certificate, 'c', 'c."attemptId" = a.id AND c."organizationId" = :org')
      .where('a."organizationId" = :org', { org });
    if (q.trainingId) qb.andWhere('a."trainingId" = :tid', { tid: q.trainingId });
    if (q.workerId) qb.andWhere('a."workerId" = :wid', { wid: q.workerId });
    if (q.status) qb.andWhere('a.status = :st', { st: q.status });
    if (q.from) qb.andWhere('a."startedAt" >= :from', { from: q.from });
    if (q.to) qb.andWhere(`a."startedAt" < (:to::date + interval '1 day')`, { to: q.to });
    if (q.q) qb.andWhere('(w."fullName" ILIKE :q OR w.cedula ILIKE :q OR c.code ILIKE :q)', { q: like(q.q) });
    return qb;
  }

  private attemptsSelect(qb: SelectQueryBuilder<any>, q: AttemptListQuery) {
    const order = sortBy({ startedAt: 'a."startedAt"', worker: 'w."fullName"', score: 'pct', training: 't.title' }, q.sort, 'startedAt');
    return qb.select([
      'a.id AS id', 'a.status AS status', 'a."startedAt" AS "startedAt"', 'a."completedAt" AS "completedAt"',
      'a.score AS score', 'a."maxScore" AS "maxScore"', 'a.stars AS stars', 'a.badges AS badges',
      'a.practice IS NOT NULL AS "practiced"',
      'w.id AS "workerId"', 'w."fullName" AS "workerName"', 'w.cedula AS cedula',
      't.id AS "trainingId"', 't.title AS "trainingTitle"', 't.topic AS topic', 't."durationMinutes" AS "durationMinutes"',
      'c.code AS "certificateCode"',
    ])
      .addSelect('CASE WHEN a."maxScore" > 0 THEN round(a.score * 100.0 / a."maxScore")::int END', 'pct')
      .orderBy(order, q.dir === 'asc' ? 'ASC' : 'DESC', 'NULLS LAST');
  }

  attempts(org: string, q: AttemptListQuery) {
    return this.page(this.attemptsSelect(this.attemptsBase(org, q), q), this.attemptsBase(org, q), q);
  }

  /** Exporte CSV con los mismos filtros del listado (sin paginar, máx. 10 000 filas). */
  async attemptsCsv(org: string, q: AttemptListQuery) {
    const rows = await this.attemptsSelect(this.attemptsBase(org, q), q).limit(10000).getRawMany();
    const head = ['Tema', 'Capacitación', 'Horas', 'Fecha', 'Cédula', 'Nombre', 'Nota', 'Estado', 'Certificado', 'Práctica', 'Estrellas', 'Insignias'];
    const lines = rows.map((r) => [
      r.topic, r.trainingTitle, (r.durationMinutes / 60).toFixed(2),
      new Date(r.completedAt ?? r.startedAt).toISOString().slice(0, 10), r.cedula, r.workerName,
      r.maxScore ? `${r.score}/${r.maxScore}` : '', STATUS[r.status], r.certificateCode ?? '',
      r.practiced ? 'Sí' : 'No', r.stars ?? '', (r.badges ?? []).map((b: string) => BADGES[b as keyof typeof BADGES]?.label ?? b).join(' | '),
    ].map(csv).join(','));
    return '﻿' + [head.map(csv).join(','), ...lines].join('\n');
  }

  /** Detalle de un intento con cada respuesta: la evidencia que respalda la nota. */
  async attempt(org: string, id: string) {
    const [a] = await this.attemptsSelect(this.attemptsBase(org, {} as AttemptListQuery).andWhere('a.id = :id', { id }), {} as AttemptListQuery)
      .addSelect(['a."consentAt" AS "consentAt"', 'a.ip AS ip', 'a."userAgent" AS "userAgent"', 'a.practice AS practice'])
      .getRawMany();
    if (!a) throw new NotFoundException('Intento no encontrado');
    const answers = await this.ds.getRepository(AttemptAnswer).createQueryBuilder('aa')
      .innerJoin(Scenario, 's', 's.id = aa."scenarioId" AND s."organizationId" = :org')
      .where('aa."attemptId" = :id AND aa."organizationId" = :org', { id, org })
      .select(['aa.id AS id', 's.title AS title', 's.kind AS kind', 's.position AS position', 's."maxPoints" AS "maxPoints"',
        'aa.points AS points', 'aa.correct AS correct', 'aa."elapsedMs" AS "elapsedMs"', 'aa."answeredAt" AS "answeredAt"',
        `aa.answer - 'taps' AS answer`, `jsonb_array_length(coalesce(aa.answer->'taps', '[]'::jsonb)) AS taps`])
      .orderBy('s.position', 'ASC')
      .getRawMany();
    return { ...a, badges: badgeList(a.badges ?? []), answers };
  }

  // ---------- certificados ----------
  async certificates(org: string, q: ListQuery) {
    const base = () => {
      const qb = this.ds.getRepository(Certificate).createQueryBuilder('c')
        .innerJoin(Attempt, 'a', 'a.id = c."attemptId" AND a."organizationId" = :org')
        .innerJoin(Worker, 'w', 'w.id = a."workerId" AND w."organizationId" = :org')
        .innerJoin(Training, 't', 't.id = a."trainingId" AND t."organizationId" = :org')
        .where('c."organizationId" = :org', { org });
      if (q.q) qb.andWhere('(c.code ILIKE :q OR w."fullName" ILIKE :q OR w.cedula ILIKE :q OR t.title ILIKE :q)', { q: like(q.q) });
      return qb;
    };
    const order = sortBy({ issuedAt: 'c."issuedAt"', worker: 'w."fullName"', training: 't.title' }, q.sort, 'issuedAt');
    const qb = base().select([
      'c.id AS id', 'c.code AS code', 'c."issuedAt" AS "issuedAt"', 'a.id AS "attemptId"', 'a.score AS score', 'a."maxScore" AS "maxScore"',
      'w."fullName" AS "workerName"', 'w.cedula AS cedula', 't.title AS "trainingTitle"', 't.topic AS topic',
    ]).orderBy(order, q.dir === 'asc' ? 'ASC' : 'DESC');
    return this.page(qb, base(), q);
  }
}
