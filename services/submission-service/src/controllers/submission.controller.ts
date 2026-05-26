import express from 'express';
import Joi from 'joi';
import { createSubmission } from '../repositories/submission.repository';
import { publishSubmissionJob } from '../services/queue.service';
import { SubmissionPayload } from '../types';

const router = express.Router();

const submissionSchema = Joi.object({
  userId: Joi.string().uuid().required(),
  problemId: Joi.string().uuid().required(),
  language: Joi.string().valid('cpp', 'java', 'python', 'javascript').required(),
  sourceCode: Joi.string().min(1).max(200000).required(),
  contestId: Joi.string().uuid().optional().allow(null),
});

router.post('/', async (req, res, next) => {
  try {
    const value = await submissionSchema.validateAsync(req.body, { stripUnknown: true });
    const payload = value as SubmissionPayload;

    const submission = await createSubmission(payload);
    await publishSubmissionJob({
      submissionId: submission.id,
      userId: submission.user_id,
      problemId: submission.problem_id,
      contestId: submission.contest_id,
      language: submission.language,
      sourceCode: submission.source_code,
    });

    res.status(201).json({ submissionId: submission.id, status: submission.status });
  } catch (error) {
    next(error);
  }
});

export default router;
