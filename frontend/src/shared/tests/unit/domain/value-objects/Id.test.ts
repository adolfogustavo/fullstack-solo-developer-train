import { Id } from '../../../../domain/value-objects/Id';

describe('The Id', () => {
  it('generates a unique identifier', () => {
    const id1 = Id.generate();
    const id2 = Id.generate();

    expect(id1.value).toBeDefined();
    expect(id1.value).not.toBe(id2.value);
  });

  it('preserves the provided value', () => {
    const id = Id.create('my-custom-id');

    expect(id.value).toBe('my-custom-id');
  });

  it('considers two identifiers with the same value as equal', () => {
    const id1 = Id.create('same-id');
    const id2 = Id.create('same-id');

    expect(id1.equals(id2)).toBe(true);
  });

  it('considers two identifiers with different values as not equal', () => {
    const id1 = Id.create('id-1');
    const id2 = Id.create('id-2');

    expect(id1.equals(id2)).toBe(false);
  });
});
