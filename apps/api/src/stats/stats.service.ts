import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class StatsService {
  constructor(@InjectDataSource() private ds: DataSource) {}

  async forOrganization(orgId: string) {
    const [totals] = await this.ds.query(
      `SELECT count(*)::int AS attempts,
              count(*) FILTER (WHERE status = 'passed')::int AS passed,
              count(*) FILTER (WHERE status = 'failed')::int AS failed,
              count(DISTINCT "workerId")::int AS workers
         FROM attempts WHERE "organizationId" = $1`, [orgId]);
    const byTraining = await this.ds.query(
      `SELECT t.id, t.title,
              count(a.id)::int AS attempts,
              count(a.id) FILTER (WHERE a.status = 'passed')::int AS passed
         FROM trainings t LEFT JOIN attempts a ON a."trainingId" = t.id
        WHERE t."organizationId" = $1 GROUP BY t.id, t.title ORDER BY t.title`, [orgId]);
    const frequentErrors = await this.ds.query(
      `SELECT s.id AS "scenarioId", s.title, count(*)::int AS errors
         FROM attempt_answers aa
         JOIN attempts a ON a.id = aa."attemptId"
         JOIN scenarios s ON s.id = aa."scenarioId"
        WHERE a."organizationId" = $1 AND aa.correct = false
        GROUP BY s.id, s.title ORDER BY errors DESC LIMIT 10`, [orgId]);
    // Peligros que más se pasan por alto en "Cazador de peligros"
    const [{ hunts }] = await this.ds.query(
      `SELECT count(*)::int AS hunts FROM attempt_answers aa
         JOIN attempts a ON a.id = aa."attemptId" JOIN scenarios s ON s.id = aa."scenarioId"
        WHERE a."organizationId" = $1 AND s.kind = 'hazard_hunt'`, [orgId]);
    const missedRows: { label: string; misses: number }[] = await this.ds.query(
      `SELECT h->>'label' AS label, count(*)::int AS misses
         FROM attempt_answers aa
         JOIN attempts a ON a.id = aa."attemptId"
         JOIN scenarios s ON s.id = aa."scenarioId"
         CROSS JOIN LATERAL jsonb_array_elements_text(COALESCE(aa.answer->'missed', '[]'::jsonb)) AS m(id)
         JOIN LATERAL jsonb_array_elements(s.content->'hotspots') AS h ON h->>'id' = m.id
        WHERE a."organizationId" = $1 AND s.kind = 'hazard_hunt'
        GROUP BY h->>'label' ORDER BY misses DESC LIMIT 10`, [orgId]);
    const missedHazards = missedRows.map((r) => ({ ...r, pct: hunts ? Math.round((r.misses / hunts) * 100) : 0 }));
    const finished = totals.passed + totals.failed;
    return {
      ...totals,
      passRate: finished ? Math.round((totals.passed / finished) * 100) : null,
      byTraining,
      frequentErrors,
      hunts,
      missedHazards,
    };
  }
}
