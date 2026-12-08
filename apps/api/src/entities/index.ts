import { AttemptAnswer } from './attempt-answer.entity';
import { Attempt } from './attempt.entity';
import { AuditEvent } from './audit-event.entity';
import { Certificate } from './certificate.entity';
import { Organization } from './organization.entity';
import { Scenario } from './scenario.entity';
import { Training } from './training.entity';
import { User } from './user.entity';
import { Worker } from './worker.entity';

export const ENTITIES = [
  Organization, User, Worker, Training, Scenario, Attempt, AttemptAnswer, Certificate, AuditEvent,
];
