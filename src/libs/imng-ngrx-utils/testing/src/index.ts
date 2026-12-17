/// <reference types="jest" />

export function mockConsoleError() {
  return jest.spyOn(console, 'error').mockImplementation();
}

export function mockConsoleWarn() {
  return jest.spyOn(console, 'warn').mockImplementation();
}

export function mockConsoleGroup() {
  return jest.spyOn(console, 'group').mockImplementation();
}

export { createMockFacade } from './create-mock-facade';
export { readFirst } from './read-first';
export { readAll } from './read-all';
