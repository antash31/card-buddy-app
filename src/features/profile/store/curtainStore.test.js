/* global test, expect */
import { useCurtainStore } from './curtainStore';

test('starts up and can be put down and raised', () => {
  expect(useCurtainStore.getState().open).toBe(false);
  useCurtainStore.getState().setOpen(true);
  expect(useCurtainStore.getState().open).toBe(true);
  useCurtainStore.getState().setOpen(false);
  expect(useCurtainStore.getState().open).toBe(false);
});
