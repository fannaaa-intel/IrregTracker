import { inOrder } from './queue';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('inOrder', () => {
  it('finishes a slow earlier update before a quick later one starts', async () => {
    const log: string[] = [];
    const slow = inOrder(async () => {
      log.push('old starts');
      await wait(10);
      log.push('old ends');
    });
    const quick = inOrder(async () => {
      log.push('new starts');
      return 'done';
    });
    expect(await quick).toBe('done');
    await slow;
    expect(log).toEqual(['old starts', 'old ends', 'new starts']);
  });

  it('reports a failure to its own caller and keeps going', async () => {
    const failed = inOrder(async () => {
      throw new Error('blocked');
    });
    const after = inOrder(async () => 'ok');
    await expect(failed).rejects.toThrow('blocked');
    expect(await after).toBe('ok');
  });
});
