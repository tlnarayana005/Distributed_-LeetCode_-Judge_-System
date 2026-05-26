export interface SubmissionPayload {
  userId: string;
  problemId: string;
  language: 'cpp' | 'java' | 'python' | 'javascript';
  sourceCode: string;
  contestId?: string | null;
}

export interface SubmissionJob {
  submissionId: string;
  userId: string;
  problemId: string;
  contestId?: string | null;
  language: string;
  sourceCode: string;
}
