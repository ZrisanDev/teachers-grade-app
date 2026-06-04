import { describe, it, expect } from 'vitest';

// We test that the module exports exist and have the correct function signatures.
// These are smoke tests — full integration tests would need an InsForge backend.

// ---------------------------------------------------------------------------
// createClassroomWithSubjects signature
// ---------------------------------------------------------------------------
describe('createClassroomWithSubjects (smoke)', () => {
  it('module exports createClassroomWithSubjects as a function', async () => {
    const mod = await import('@/lib/salon/create-classroom');
    expect(typeof mod.createClassroomWithSubjects).toBe('function');
  });

  it('function has the correct parameter count (formData, teacherId)', async () => {
    const mod = await import('@/lib/salon/create-classroom');
    // Function.length reports the number of named parameters before the first default
    expect(mod.createClassroomWithSubjects.length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// createStudents signature
// ---------------------------------------------------------------------------
describe('createStudents (smoke)', () => {
  it('module exports createStudents as a function', async () => {
    const mod = await import('@/lib/salon/create-classroom');
    expect(typeof mod.createStudents).toBe('function');
  });

  it('function has the correct parameter count (classroomId, validatedStudents)', async () => {
    const mod = await import('@/lib/salon/create-classroom');
    expect(mod.createStudents.length).toBe(2);
  });
});
