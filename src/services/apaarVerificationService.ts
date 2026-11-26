import { Student, VerificationStatus } from '../types';

export interface ApaarSimulationResult {
  found: boolean;
  student?: Student;
  verificationRef: string;
  verificationDate: string;
  checks: {
    label: string;
    passed: boolean;
    detail: string;
  }[];
  status: VerificationStatus | 'NOT_FOUND';
}

/**
 * Modular APAAR verification adapter.
 * Currently runs a local simulation against prototype mock records.
 * Replace the body of `verifyApaarRecord` with an authorized backend/API gateway
 * integration when connecting to production credential infrastructure.
 */
export async function verifyApaarRecord(
  query: string,
  students: Student[]
): Promise<ApaarSimulationResult> {
  const normalized = query.trim().toUpperCase();
  const digitsOnly = normalized.replace(/[^0-9]/g, '');

  // Simulated network verification latency
  await new Promise((resolve) => setTimeout(resolve, 420));

  const matched = students.find((s) => {
    const rawUpper = s.apaarIdRaw.toUpperCase();
    const maskedUpper = s.maskedApaarId.toUpperCase();
    const rawDigits = rawUpper.replace(/[^0-9]/g, '');
    const last4 = rawDigits.slice(-4);
    return (
      rawUpper === normalized ||
      maskedUpper === normalized ||
      s.studentId.toUpperCase() === normalized ||
      (digitsOnly.length >= 4 && rawDigits === digitsOnly) ||
      (digitsOnly.length === 4 && last4 === digitsOnly)
    );
  });

  const now = new Date();
  const verificationDate = now.toISOString().split('T')[0];
  const verificationRef = `SIM-REF-${now.getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`;

  if (!matched) {
    return {
      found: false,
      verificationRef,
      verificationDate,
      status: 'NOT_FOUND',
      checks: [
        {
          label: 'APAAR Format Validation',
          passed: digitsOnly.length === 12 || normalized.startsWith('XXXX-XXXX-'),
          detail: 'Checks 12-digit academic identifier structure.',
        },
        {
          label: 'Local Prototype Registry Lookup',
          passed: false,
          detail: 'No matching student record found in local simulation dataset.',
        },
      ],
    };
  }

  return {
    found: true,
    student: matched,
    verificationRef: matched.verificationRef || verificationRef,
    verificationDate: matched.verificationDate || verificationDate,
    status: matched.verificationStatus,
    checks: [
      {
        label: 'Identifier Format Check',
        passed: true,
        detail: `Validated masked format ${matched.maskedApaarId}`,
      },
      {
        label: 'Institution Enrollment Match',
        passed: true,
        detail: `Matched ${matched.enrollmentNumber} at ${matched.institutionName}`,
      },
      {
        label: 'Record Verification State',
        passed: matched.verificationStatus === 'VERIFIED',
        detail:
          matched.verificationStatus === 'VERIFIED'
            ? 'Simulated record marked VERIFIED in local demo registry.'
            : matched.verificationStatus === 'PENDING'
            ? 'Record awaiting institutional verification sign-off.'
            : 'Record flagged as REJECTED due to mismatch in demographic/academic details.',
      },
    ],
  };
}
