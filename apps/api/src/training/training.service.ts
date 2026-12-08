import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Page, like, sortBy } from '../common/list-query';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { AttemptAnswer } from '../entities/attempt-answer.entity';
import { Attempt } from '../entities/attempt.entity';
import { AuditEvent } from '../entities/audit-event.entity';
import { Certificate } from '../entities/certificate.entity';
import { Organization } from '../entities/organization.entity';
import { Scenario } from '../entities/scenario.entity';
import { Training } from '../entities/training.entity';
import { Worker } from '../entities/worker.entity';
import { isValidCedula } from './cedula';
import { badgeList, starsFor } from './badges';
import { ZONES, ZoneState } from './plant';
import { AnswerDto, CreateTrainingDto, HuntDto, PracticeDto, StartDto, TrainingListQuery, UpdateTrainingDto } from './dto';
import { HuntContent, PRACTICA_01 } from './hunt-template';
import { toScenarioRows } from './template';
import { TEMPLATES } from './templates';

type Opt = { id: string; label: string; points: number; feedback: string };
type Content = { icon?: string; hazard?: string; prompt: string; options: Opt[] };

const maskName = (n: string) => n.trim().split(/\s+/).map((w) => w[0] + '*'.repeat(Math.max(w.length - 1, 2))).join(' ');
const LEVELS: Record<number, string> = { 10: 'Eliminación', 7: 'Sustitución', 6: 'Ingeniería', 4: 'Administrativo', 2: 'EPP' };
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

@Injectable()
export class TrainingService {
  constructor(
    @InjectRepository(Training) private trainings: Repository<Training>,
    @InjectRepository(Scenario) private scenarios: Repository<Scenario>,
    @InjectRepository(Worker) private workers: Repository<Worker>,
    @InjectRepository(Attempt) private attempts: Repository<Attempt>,
    @InjectRepository(AttemptAnswer) private answers: Repository<AttemptAnswer>,
    @InjectRepository(Certificate) private certs: Repository<Certificate>,
    @InjectRepository(AuditEvent) private audit: Repository<AuditEvent>,
    @InjectRepository(Organization) private orgs: Repository<Organization>,
  ) {}

  private log(organizationId: string, type: string, attemptId: string | null, payload: Record<string, unknown> = {}) {
    return this.audit.save(this.audit.create({ organizationId, type, attemptId, payload }));
  }

  // ---------- técnico ----------
  async create(orgId: string, userId: string, dto: CreateTrainingDto) {
    const tpl = TEMPLATES[dto.template ?? 'cazador-peligros'];
    const t = await this.trainings.save(this.trainings.create({
      organizationId: orgId, createdByUserId: userId, title: dto.title,
      topic: tpl.topic, legalBasis: null, durationMinutes: tpl.durationMinutes,
      passThresholdPct: dto.passThresholdPct ?? 70,
      accessToken: randomBytes(9).toString('base64url'),
    }));
    await this.scenarios.save(toScenarioRows(tpl.defs).map((r) => this.scenarios.create({ ...r, organizationId: orgId, trainingId: t.id })));
    return t;
  }

  /** Listado paginado de capacitaciones del cliente, con número de intentos y aprobados. */
  async list(orgId: string, q: TrainingListQuery): Promise<Page<Record<string, unknown>>> {
    const base = () => {
      const qb = this.trainings.createQueryBuilder('t').where('t.organizationId = :org', { org: orgId });
      if (q.q) qb.andWhere('(t.title ILIKE :q OR t.topic ILIKE :q)', { q: like(q.q) });
      if (q.status) qb.andWhere('t.active = :act', { act: q.status === 'active' });
      if (q.topic) qb.andWhere('t.topic = :topic', { topic: q.topic });
      return qb;
    };
    const total = await base().getCount();
    const order = sortBy({ createdAt: 't."createdAt"', title: 't.title', attempts: 'attempts' }, q.sort, 'createdAt');
    const items = await base()
      .leftJoin(Attempt, 'a', 'a."trainingId" = t.id AND a."organizationId" = t."organizationId"')
      .select(['t.id AS id', 't.title AS title', 't.topic AS topic', 't."accessToken" AS "accessToken"', 't.active AS active',
        't."passThresholdPct" AS "passThresholdPct"', 't."durationMinutes" AS "durationMinutes"', 't."createdAt" AS "createdAt"'])
      .addSelect('count(a.id)::int', 'attempts')
      .addSelect(`count(a.id) FILTER (WHERE a.status = 'passed')::int`, 'passed')
      .groupBy('t.id')
      .orderBy(order, q.dir === 'asc' ? 'ASC' : 'DESC')
      .offset((q.page - 1) * q.pageSize).limit(q.pageSize)
      .getRawMany();
    return { items, total, page: q.page, pageSize: q.pageSize };
  }

  private async owned(orgId: string, id: string) {
    const t = await this.trainings.findOne({ where: { id, organizationId: orgId } });
    if (!t) throw new NotFoundException('Capacitación no encontrada');
    return t;
  }

  async detail(orgId: string, id: string) {
    const t = await this.owned(orgId, id);
    const [c] = await this.attempts.manager.query(
      `SELECT count(*)::int AS attempts,
              count(*) FILTER (WHERE status = 'passed')::int AS passed,
              count(*) FILTER (WHERE status = 'failed')::int AS failed,
              count(DISTINCT "workerId")::int AS workers
         FROM attempts WHERE "organizationId" = $1 AND "trainingId" = $2`, [orgId, id]);
    const scenarios = await this.scenarios.count({ where: { organizationId: orgId, trainingId: id } });
    return { ...t, ...c, scenarios };
  }

  async update(orgId: string, id: string, dto: UpdateTrainingDto) {
    const t = await this.owned(orgId, id);
    Object.assign(t, dto);
    await this.trainings.save(t);
    await this.log(orgId, 'training_updated', null, { trainingId: id, ...dto });
    return t;
  }

  /** Solo se borra si no tiene intentos: la evidencia no se elimina, se desactiva la capacitación. */
  async remove(orgId: string, id: string) {
    await this.owned(orgId, id);
    if (await this.attempts.exist({ where: { organizationId: orgId, trainingId: id } })) {
      throw new ConflictException('Tiene intentos registrados; desactívala en lugar de eliminarla');
    }
    await this.scenarios.delete({ organizationId: orgId, trainingId: id });
    await this.trainings.delete({ id, organizationId: orgId });
    await this.log(orgId, 'training_deleted', null, { trainingId: id });
    return { ok: true };
  }

  // ---------- trabajador (público) ----------
  private async byToken(token: string) {
    const t = await this.trainings.findOne({ where: { accessToken: token, active: true } });
    if (!t) throw new NotFoundException('Capacitación no encontrada');
    return t;
  }

  async info(token: string) {
    const t = await this.byToken(token);
    const org = await this.orgs.findOneByOrFail({ id: t.organizationId });
    const hasPractice = await this.scenarios.exist({ where: { trainingId: t.id, kind: 'hazard_hunt' } });
    return { title: t.title, topic: t.topic, durationMinutes: t.durationMinutes, organization: org.name, hasPractice };
  }

  async start(token: string, dto: StartDto, meta: { ip?: string; ua?: string }) {
    if (!dto.consent) throw new BadRequestException('Se requiere el consentimiento de datos');
    if (!isValidCedula(dto.cedula)) throw new BadRequestException('Cédula inválida');
    const t = await this.byToken(token);
    let w = await this.workers.findOne({ where: { organizationId: t.organizationId, cedula: dto.cedula } });
    w = await this.workers.save(w ? { ...w, fullName: dto.fullName.trim() } : this.workers.create({
      organizationId: t.organizationId, cedula: dto.cedula, fullName: dto.fullName.trim() }));
    const a = await this.attempts.save(this.attempts.create({
      organizationId: t.organizationId, trainingId: t.id, workerId: w.id, consentAt: new Date(),
      ip: meta.ip ?? null, userAgent: meta.ua?.slice(0, 250) ?? null,
    }));
    await this.log(t.organizationId, 'attempt_started', a.id, { workerId: w.id, trainingId: t.id });
    const sc = await this.scenarios.find({ where: { trainingId: t.id }, order: { position: 'ASC' } });
    return {
      attemptId: a.id,
      // La práctica solo se ofrece si la capacitación tiene búsqueda de peligros.
      practice: sc.some((s) => s.kind === 'hazard_hunt') ? PRACTICA_01 : null,
      scenarios: sc.map((s) => {
        if (s.kind === 'hazard_hunt') {
          const h = s.content as unknown as HuntContent;
          // Las posiciones van al celular para dar respuesta inmediata; la nota se recalcula en el servidor (hunt()).
          return { id: s.id, kind: s.kind, title: s.title, prompt: h.prompt, scene: h.scene, width: h.width, height: h.height,
            timeLimitSec: h.timeLimitSec, freeFalseAlarms: h.freeFalseAlarms, hitMargin: h.hitMargin,
            hotspots: h.hotspots.map(({ id, x, y, r, label }) => ({ id, x, y, r, label })) };
        }
        const c = s.content as unknown as Content;
        return { id: s.id, kind: s.kind, title: s.title, icon: c.icon, hazard: c.hazard, prompt: c.prompt,
          options: shuffle(c.options.map((o) => ({ id: o.id, label: o.label }))) };
      }),
    };
  }

  private async openAttempt(id: string) {
    const a = await this.attempts.findOne({ where: { id } });
    if (!a) throw new NotFoundException('Intento no encontrado');
    if (a.status !== 'in_progress') throw new ConflictException('El intento ya terminó');
    return a;
  }

  /** Registra la misión de práctica. No suma puntos; queda como evidencia y habilita insignias. */
  async practice(attemptId: string, dto: PracticeDto) {
    const a = await this.openAttempt(attemptId);
    if (a.practice) throw new ConflictException('La práctica ya se registró');
    const total = PRACTICA_01.hotspots.length;
    if (dto.found > total || dto.hints > PRACTICA_01.maxHints) throw new BadRequestException('Datos de práctica inválidos');
    a.practice = { found: dto.found, total, hints: dto.hints, durationMs: dto.durationMs, at: new Date().toISOString() };
    await this.attempts.save(a);
    await this.log(a.organizationId, 'practice_completed', attemptId, { found: dto.found, total, hints: dto.hints });
    return { ok: true };
  }

  async answer(attemptId: string, dto: AnswerDto) {
    const a = await this.openAttempt(attemptId);
    const s = await this.scenarios.findOne({ where: { id: dto.scenarioId, trainingId: a.trainingId } });
    if (!s) throw new NotFoundException('Escenario no encontrado');
    if (s.kind === 'hazard_hunt') throw new BadRequestException('Este escenario se responde con /hunt');
    const c = s.content as unknown as Content;
    const opt = c.options.find((o) => o.id === dto.optionId);
    if (!opt) throw new BadRequestException('Opción inválida');
    if (await this.answers.exist({ where: { attemptId, scenarioId: s.id } })) throw new ConflictException('Ya respondida');
    const correct = opt.points === s.maxPoints;
    await this.answers.save(this.answers.create({
      organizationId: a.organizationId, attemptId, scenarioId: s.id, answer: { optionId: opt.id, label: opt.label }, points: opt.points, correct, elapsedMs: dto.elapsedMs }));
    await this.log(a.organizationId, 'answered', attemptId, { scenarioId: s.id, optionId: opt.id, points: opt.points });
    const best = c.options.find((o) => o.points === s.maxPoints)!;
    const ladder = s.kind === 'game'
      ? [...c.options].sort((x, y) => y.points - x.points).map((o) => ({ id: o.id, level: LEVELS[o.points], points: o.points }))
      : null;
    return { points: opt.points, maxPoints: s.maxPoints, correct, feedback: opt.feedback, best: correct ? null : { label: best.label }, ladder };
  }

  /** Califica la búsqueda a partir de los toques crudos (no confía en la nota del celular). */
  async hunt(attemptId: string, dto: HuntDto) {
    const a = await this.openAttempt(attemptId);
    const s = await this.scenarios.findOne({ where: { id: dto.scenarioId, trainingId: a.trainingId, kind: 'hazard_hunt' } });
    if (!s) throw new NotFoundException('Escenario no encontrado');
    if (await this.answers.exist({ where: { attemptId, scenarioId: s.id } })) throw new ConflictException('Ya respondida');
    const c = s.content as unknown as HuntContent;
    const limitMs = c.timeLimitSec * 1000;
    if (dto.durationMs < 3000) throw new BadRequestException('Duración demasiado corta');

    const found = new Set<string>();
    let falseAlarms = 0;
    let last = -1;
    for (const tap of dto.taps) {
      if (tap.t < last) throw new BadRequestException('Secuencia de toques inválida');
      last = tap.t;
      if (tap.t > limitMs + 2000) break; // toques después del tiempo no cuentan
      const h = c.hotspots.find((z) => Math.hypot(z.x - tap.x, z.y - tap.y) <= z.r + c.hitMargin);
      if (h) found.add(h.id);
      else falseAlarms++;
    }
    const penalty = Math.max(0, falseAlarms - c.freeFalseAlarms);
    const points = Math.max(0, found.size - penalty);
    const missed = c.hotspots.filter((h) => !found.has(h.id)).map((h) => h.id);
    const correct = missed.length === 0 && penalty === 0;
    await this.answers.save(this.answers.create({
      organizationId: a.organizationId, attemptId, scenarioId: s.id, points, correct, elapsedMs: Math.min(dto.durationMs, limitMs),
      answer: { found: [...found], missed, falseAlarms, penalty, taps: dto.taps, durationMs: dto.durationMs },
    }));
    await this.log(a.organizationId, 'hunt_completed', attemptId, { scenarioId: s.id, found: found.size, missed, falseAlarms });
    return {
      found: found.size, total: c.hotspots.length, falseAlarms, freeFalseAlarms: c.freeFalseAlarms, penalty,
      points, maxPoints: s.maxPoints,
      hazards: c.hotspots.map((h) => ({ id: h.id, label: h.label, type: h.type, why: h.why, found: found.has(h.id) })),
    };
  }

  async finish(attemptId: string) {
    const a = await this.openAttempt(attemptId);
    const t = await this.trainings.findOneByOrFail({ id: a.trainingId });
    const sc = await this.scenarios.find({ where: { trainingId: t.id } });
    const ans = await this.answers.find({ where: { attemptId } });
    if (ans.length < sc.length) throw new BadRequestException('Faltan escenarios por responder');
    const score = ans.reduce((n, x) => n + x.points, 0);
    const maxScore = sc.reduce((n, x) => n + x.maxPoints, 0);
    const percent = Math.round((score / maxScore) * 100);
    const passed = (score / maxScore) * 100 >= t.passThresholdPct;
    const kind = new Map(sc.map((x) => [x.id, x.kind]));
    const hunts = ans.filter((x) => kind.get(x.scenarioId) === 'hazard_hunt').map((x) => x.answer as { missed: string[]; falseAlarms: number; found: string[] });
    const games = ans.filter((x) => kind.get(x.scenarioId) === 'game');
    const previous = await this.attempts.createQueryBuilder('p')
      .where('p."organizationId" = :org AND p."trainingId" = :t AND p."workerId" = :w AND p.id <> :id AND p.status <> :st',
        { org: a.organizationId, t: t.id, w: a.workerId, id: a.id, st: 'in_progress' }).getCount();

    // Insignias posibles según el contenido de la capacitación, y las que ganó.
    const available: string[] = [];
    const earned: string[] = [];
    const check = (id: string, ok: boolean) => { available.push(id); if (ok) earned.push(id); };
    if (hunts.length) {
      check('entrenado', !!a.practice && a.practice.found === a.practice.total);
      check('autonomo', !!a.practice && a.practice.found === a.practice.total && a.practice.hints === 0);
      check('ojo-halcon', hunts.every((h) => h.missed.length === 0));
      check('pulso-firme', hunts.every((h) => h.falseAlarms === 0 && h.found.length > 0));
    }
    if (games.length) check('maestro-controles', games.every((g) => g.correct));
    check('a-la-primera', passed && previous === 0);

    a.status = passed ? 'passed' : 'failed';
    a.score = score; a.maxScore = maxScore; a.completedAt = new Date();
    a.stars = starsFor(passed, percent); a.badges = earned;
    await this.attempts.save(a);
    await this.log(a.organizationId, 'attempt_completed', attemptId, { score, maxScore, passed, stars: a.stars, badges: earned });
    let code: string | null = null;
    if (passed) {
      const raw = randomBytes(6).toString('hex').toUpperCase();
      code = `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}`;
      await this.certs.save(this.certs.create({ organizationId: a.organizationId, attemptId, code }));
      await this.log(a.organizationId, 'certificate_issued', attemptId, { code });
    }
    return { passed, score, maxScore, percent, threshold: t.passThresholdPct, completedAt: a.completedAt, certificateCode: code,
      stars: a.stars, badges: badgeList(earned), available: badgeList(available), practice: a.practice };
  }

  /**
   * Mapa "Mi planta segura" del trabajador de este intento, dentro de su empresa.
   * El id del intento (UUID que solo tiene su celular) es la llave: no se consulta por cédula.
   */
  async plant(attemptId: string) {
    const a = await this.attempts.findOne({ where: { id: attemptId } });
    if (!a) throw new NotFoundException('Intento no encontrado');
    const org = a.organizationId;
    const passed: { topic: string; id: string; stars: number | null; completedAt: Date }[] = await this.attempts.manager.query(
      `SELECT t.topic, a.id, a.stars, a."completedAt"
         FROM attempts a JOIN trainings t ON t.id = a."trainingId" AND t."organizationId" = $1
        WHERE a."organizationId" = $1 AND a."workerId" = $2 AND a.status = 'passed'
        ORDER BY a."completedAt"`, [org, a.workerId]);
    const active = await this.trainings.find({ where: { organizationId: org, active: true }, order: { createdAt: 'DESC' } });
    const zones = ZONES.map((z) => {
      const mine = passed.filter((p) => p.topic === z.topic);
      const training = active.find((t) => t.topic === z.topic) ?? null;
      const state: ZoneState = mine.length ? 'fixed' : training ? 'pending' : 'soon';
      return {
        id: z.id, name: z.name, topic: z.topic, state,
        stars: mine.length ? Math.max(...mine.map((m) => m.stars ?? 1)) : 0,
        // Recién arreglada: la primera aprobación del tema es este intento.
        justFixed: mine.length > 0 && mine[0].id === a.id,
        // Enlace para seguir avanzando (los enlaces de capacitación ya son públicos vía QR).
        next: state === 'pending' && training ? { title: training.title, token: training.accessToken } : null,
      };
    });
    return { fixed: zones.filter((z) => z.state === 'fixed').length, total: zones.length, zones };
  }

  async verify(code: string) {
    const c = await this.certs.findOne({ where: { code: code.toUpperCase() } });
    if (!c) throw new NotFoundException('Certificado no válido');
    const a = await this.attempts.findOneByOrFail({ id: c.attemptId });
    const [t, w, org] = await Promise.all([
      this.trainings.findOneByOrFail({ id: a.trainingId }), this.workers.findOneByOrFail({ id: a.workerId }),
      this.orgs.findOneByOrFail({ id: a.organizationId }),
    ]);
    return { valid: true, code: c.code, worker: maskName(w.fullName), topic: t.topic, organization: org.name,
      durationMinutes: t.durationMinutes, completedAt: a.completedAt, score: a.score, maxScore: a.maxScore,
      stars: a.stars, badges: badgeList(a.badges ?? []) };
  }
}
