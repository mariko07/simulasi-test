import { describe, expect, test } from 'bun:test';
import { packageContentError, packageTier } from './model';

const question = (tier: string, subcategoryId: string | null = 'twk') => ({ tier, subcategoryId });
const free = { pointsCost: 0 };
const paid = { pointsCost: 10 };
const premium = { pointsCost: 25, isPremium: true };

describe('package content rules', () => {
  test('derives the package tier from price and premium flag', () => {
    expect([free, paid, premium].map(packageTier)).toEqual(['free', 'paid', 'premium']);
  });
  test('a package only holds questions up to its own tier', () => {
    expect(packageContentError(free, [question('free')])).toBeNull();
    expect(packageContentError(free, [question('paid')])).not.toBeNull();
    expect(packageContentError(paid, [question('free'), question('paid')])).toBeNull();
    expect(packageContentError(paid, [question('premium')])).not.toBeNull();
    expect(packageContentError(premium, [question('free'), question('paid'), question('premium')])).toBeNull();
  });
  test('premium needs a price', () => {
    expect(packageContentError({ pointsCost: 0, isPremium: true }, [])).not.toBeNull();
  });
  test('a subcategory package rejects questions from elsewhere', () => {
    expect(packageContentError({ ...paid, subcategoryId: 'twk' }, [question('paid')])).toBeNull();
    expect(packageContentError({ ...paid, subcategoryId: 'twk' }, [question('paid', 'tiu'), question('paid', null)])).not.toBeNull();
  });
});
