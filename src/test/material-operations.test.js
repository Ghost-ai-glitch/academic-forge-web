import { expect, test } from 'bun:test';
import { publishMaterial, removeMaterial } from '../lib/material-operations';
test('successful upload saves a record without cleanup', async () => {
  const calls = [];
  await publishMaterial({upload: async () => { calls.push('upload'); }, save: async () => { calls.push('save'); }, cleanup: async () => { calls.push('cleanup'); }});
  expect(calls).toEqual(['upload', 'save']);
});
test('failed save cleans up the uploaded file', async () => {
  const calls = [];
  await expect(publishMaterial({upload: async () => { calls.push('upload'); }, save: async () => { throw new Error('save failed'); }, cleanup: async () => { calls.push('cleanup'); }})).rejects.toThrow('save failed');
  expect(calls).toEqual(['upload', 'cleanup']);
});
test('failed file upload does not create a library record', async () => {
  let saved = false;
  await expect(publishMaterial({upload: async () => { throw new Error('upload failed'); }, save: async () => { saved = true; }, cleanup: async () => {}})).rejects.toThrow('upload failed');
  expect(saved).toBe(false);
});
test('failed file removal keeps the record for retry', async () => {
  let removed = false;
  await expect(removeMaterial({removeFile: async () => { throw new Error('storage failure'); }, removeRecord: async () => { removed = true; }})).rejects.toThrow('storage failure');
  expect(removed).toBe(false);
});
test('successful removal deletes both file and record in order', async () => {
  const calls = [];
  await removeMaterial({removeFile: async () => { calls.push('file'); }, removeRecord: async () => { calls.push('record'); }});
  expect(calls).toEqual(['file', 'record']);
});
