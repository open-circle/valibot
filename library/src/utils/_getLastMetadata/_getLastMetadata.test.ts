import { describe, expect, test } from 'vitest';
import { description, email, title } from '../../actions/index.ts';
import { pipe, pipeAsync } from '../../methods/index.ts';
import { string } from '../../schemas/index.ts';
import type { BaseIssue, BaseSchema } from '../../types/index.ts';
import { _getLastMetadata } from './_getLastMetadata.ts';

describe('_getLastMetadata', () => {
  describe('should return undefined', () => {
    test('for schema without a pipeline', () => {
      expect(_getLastMetadata(string(), 'title')).toBeUndefined();
    });

    test('for schema with an empty pipeline', () => {
      expect(_getLastMetadata(pipe(string()), 'title')).toBeUndefined();
    });

    test('for schema without metadata', () => {
      expect(
        _getLastMetadata(pipe(string(), email()), 'title')
      ).toBeUndefined();
    });
  });

  describe('should return last top-level metadata', () => {
    test('for simple schema with single metadata', () => {
      expect(_getLastMetadata(pipe(string(), title('foo')), 'title')).toBe(
        'foo'
      );
    });

    test('for simple schema with multiple metadata', () => {
      expect(
        _getLastMetadata(pipe(string(), title('foo'), title('bar')), 'title')
      ).toBe('bar');
    });

    test('for schema with nested pipelines', () => {
      expect(
        _getLastMetadata(
          pipe(string(), title('foo'), pipe(string(), title('bar'))),
          'title'
        )
      ).toBe('foo');
      expect(
        _getLastMetadata(
          pipe(string(), email(), pipe(string(), title('foo'))),
          'title'
        )
      ).toBe('foo');
      expect(
        _getLastMetadata(
          pipe(pipe(string(), title('foo')), title('bar')),
          'title'
        )
      ).toBe('bar');
      expect(
        _getLastMetadata(pipe(pipe(string(), title('foo')), email()), 'title')
      ).toBe('foo');
    });

    test('for schema with deeply nested pipelines', () => {
      expect(
        _getLastMetadata(
          pipe(pipe(pipe(string(), title('foo'))), email()),
          'title'
        )
      ).toBe('foo');
      expect(
        _getLastMetadata(
          pipe(pipe(pipe(string(), title('foo')), title('bar')), email()),
          'title'
        )
      ).toBe('bar');
    });

    test('for nested schema without matching metadata', () => {
      expect(
        _getLastMetadata(
          pipe(pipe(string(), title('found')), pipe(string(), email())),
          'title'
        )
      ).toBe('found');
    });

    test('for earlier sibling with shallower metadata than later sibling', () => {
      expect(
        _getLastMetadata(
          pipe(
            pipe(string(), title('level 1')),
            pipe(pipe(string(), title('level 2')))
          ),
          'title'
        )
      ).toBe('level 1');
    });

    test('for deeper sibling pipelines at levels 2 and 3', () => {
      expect(
        _getLastMetadata(
          pipe(
            pipe(pipe(string(), title('level 2'))),
            pipe(pipe(pipe(string(), title('level 3'))))
          ),
          'title'
        )
      ).toBe('level 2');
    });

    test('for sibling pipelines with metadata at the same level 1 depth', () => {
      expect(
        _getLastMetadata(
          pipe(
            pipe(string(), title('level 1 first')),
            pipe(string(), title('level 1 second'))
          ),
          'title'
        )
      ).toBe('level 1 second');
    });

    test('for sibling pipelines with metadata at the same level 2 depth', () => {
      expect(
        _getLastMetadata(
          pipe(
            pipe(pipe(string(), title('level 2 first'))),
            pipe(pipe(string(), title('level 2 second')))
          ),
          'title'
        )
      ).toBe('level 2 second');
    });

    test('for mixed metadata types across sibling pipelines', () => {
      expect(
        _getLastMetadata(
          pipe(
            pipe(string(), description('level 1')),
            pipe(pipe(string(), description('level 2')), title('level 1 title'))
          ),
          'description'
        )
      ).toBe('level 1');
    });

    test('for async nested pipelines at different depths', () => {
      expect(
        _getLastMetadata(
          pipeAsync(
            pipe(string(), title('level 1')),
            pipeAsync(pipe(string(), title('level 2')))
          ),
          'title'
        )
      ).toBe('level 1');
    });

    test('for shared nested pipeline without redundant traversal', () => {
      const leaf = pipe(string(), title('shared'));
      let schema: BaseSchema<string, string, BaseIssue<unknown>> = leaf;
      for (let index = 0; index < 20; index++) {
        schema = pipe(schema, schema);
      }
      let reads = 0;
      const leafPipe = leaf.pipe;
      Object.defineProperty(leaf, 'pipe', {
        get() {
          reads++;
          return leafPipe;
        },
      });
      expect(_getLastMetadata(schema, 'title')).toBe('shared');
      expect(reads).toBe(1);
      expect(_getLastMetadata(schema, 'description')).toBeUndefined();
      expect(reads).toBe(2);
    });
  });
});
