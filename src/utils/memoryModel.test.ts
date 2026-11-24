import test from 'node:test';
import assert from 'node:assert/strict';
import { MEMORY_PRESETS, analyzeCustomRustCode } from './memoryModel';

test('preset A (ownership) transfers ownership from first to second and drops once', () => {
  const ownership = MEMORY_PRESETS.find((p) => p.id === 'ownership');
  assert.ok(ownership);
  assert.equal(ownership.steps.length, 5);

  const moveStep = ownership.steps[2];
  const firstVar = moveStep.stack.find((v) => v.name === 'first');
  const secondVar = moveStep.stack.find((v) => v.name === 'second');
  assert.equal(firstVar?.status, 'moved');
  assert.equal(secondVar?.status, 'owned');
  assert.equal(moveStep.heap[0].ownerName, 'second');

  const dropStep = ownership.steps[4];
  assert.equal(dropStep.heap[0].alive, false);
});

test('preset D2 (borrow-invalid) flags E0502 conflict when &mut overlaps active &', () => {
  const invalidPreset = MEMORY_PRESETS.find((p) => p.id === 'borrow-invalid');
  assert.ok(invalidPreset);
  const errorStep = invalidPreset.steps.find((s) => s.isError);
  assert.ok(errorStep);
  assert.match(errorStep.errorTitle ?? '', /E0502/);
  assert.ok(errorStep.relations.some((r) => r.conflict === true));
});

test('custom analyzer detects use-after-move when printing moved String', () => {
  const custom = `fn main() {
    let a = String::from("Cargo");
    let b = a;
    println!("{}", a);
}`;
  const steps = analyzeCustomRustCode(custom);
  const err = steps.find((s) => s.isError);
  assert.ok(err, 'Expected E0382 error step');
  assert.match(err.errorTitle ?? '', /E0382/);
});

test('custom analyzer allows Copy i32 after assignment', () => {
  const custom = `fn main() {
    let x = 42;
    let y = x;
    println!("{}", x);
}`;
  const steps = analyzeCustomRustCode(custom);
  assert.equal(steps.some((s) => s.isError), false);
  const copyStep = steps.find((s) => s.ruleTag.includes('Copy'));
  assert.ok(copyStep);
});
