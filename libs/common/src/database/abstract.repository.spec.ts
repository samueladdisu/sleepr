import { Logger, NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { AbstractRepository } from './abstract.repository';
import { AbstractDocument } from './abstract.schema';

interface TestDocument extends AbstractDocument {
  name: string;
}

describe('AbstractRepository', () => {
  let repository: TestRepository;
  let logger: Logger;
  let model: TestModelConstructor;

  class TestRepository extends AbstractRepository<TestDocument> {
    protected readonly logger = logger;
  }

  type LeanChain<TResult> = {
    lean: jest.Mock<Promise<TResult>, [boolean]>;
  };

  type TestModelInstance = {
    _id: Types.ObjectId;
    name: string;
    save: jest.Mock<Promise<{ toJSON: () => TestDocument }>, []>;
  };

  type TestModelConstructor = jest.Mock<void, [Partial<TestDocument>], TestModelInstance> & {
    findOne: jest.Mock<LeanChain<TestDocument | null>, [Record<string, unknown>]>;
    findOneAndUpdate: jest.Mock<
      LeanChain<TestDocument | null>,
      [Record<string, unknown>, Record<string, unknown>, Record<string, unknown>]
    >;
    find: jest.Mock<LeanChain<TestDocument[]>, [Record<string, unknown>]>;
    findOneAndDelete: jest.Mock<
      LeanChain<TestDocument | null>,
      [Record<string, unknown>]
    >;
  };

  const buildLeanChain = <TResult>(result: TResult): LeanChain<TResult> => ({
    lean: jest.fn().mockResolvedValue(result),
  });

  beforeEach(() => {
    logger = {
      warn: jest.fn(),
    } as unknown as Logger;

    model = Object.assign(
      jest.fn(function (this: TestModelInstance, document: Partial<TestDocument>) {
        this._id = document._id as Types.ObjectId;
        this.name = document.name as string;
        this.save = jest.fn().mockResolvedValue({
          toJSON: () =>
            ({
              _id: this._id,
              name: this.name,
            }) as TestDocument,
        });
      }),
      {
        findOne: jest.fn(),
        findOneAndUpdate: jest.fn(),
        find: jest.fn(),
        findOneAndDelete: jest.fn(),
      },
    ) as TestModelConstructor;

    repository = new TestRepository(model as unknown as Model<TestDocument>);
  });

  it('should create a document with an ObjectId', async () => {
    const result = await repository.create({
      name: 'reservation',
    } as Omit<TestDocument, '_id'>);

    expect(model).toHaveBeenCalledWith({
      name: 'reservation',
      _id: expect.any(Types.ObjectId),
    });
    expect(result).toEqual(
      expect.objectContaining({
        name: 'reservation',
      }),
    );
  });

  it('should return a document from findOne', async () => {
    const document = { _id: new Types.ObjectId(), name: 'one' } as TestDocument;
    model.findOne.mockReturnValue(buildLeanChain(document));

    const result = await repository.findOne({ name: 'one' });

    expect(model.findOne).toHaveBeenCalledWith({ name: 'one' });
    expect(result).toEqual(document);
  });

  it('should throw NotFoundException when findOne does not match', async () => {
    model.findOne.mockReturnValue(buildLeanChain(null));

    await expect(repository.findOne({ name: 'missing' })).rejects.toThrow(
      NotFoundException,
    );
    expect(logger.warn).toHaveBeenCalledWith(
      'Document not found with filterQuery',
      { name: 'missing' },
    );
  });

  it('should update and return a document', async () => {
    const document = { _id: new Types.ObjectId(), name: 'updated' } as TestDocument;
    model.findOneAndUpdate.mockReturnValue(buildLeanChain(document));

    const result = await repository.findOneAndUpdate(
      { name: 'one' },
      { $set: { name: 'updated' } },
    );

    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      { name: 'one' },
      { $set: { name: 'updated' } },
      { new: true },
    );
    expect(result).toEqual(document);
  });

  it('should throw NotFoundException when update does not match', async () => {
    model.findOneAndUpdate.mockReturnValue(buildLeanChain(null));

    await expect(
      repository.findOneAndUpdate({ name: 'missing' }, { $set: { name: 'x' } }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should return all matching documents', async () => {
    const documents = [
      { _id: new Types.ObjectId(), name: 'one' } as TestDocument,
      { _id: new Types.ObjectId(), name: 'two' } as TestDocument,
    ];
    model.find.mockReturnValue(buildLeanChain(documents));

    const result = await repository.find({});

    expect(model.find).toHaveBeenCalledWith({});
    expect(result).toEqual(documents);
  });

  it('should delete and return a document', async () => {
    const document = { _id: new Types.ObjectId(), name: 'gone' } as TestDocument;
    model.findOneAndDelete.mockReturnValue(buildLeanChain(document));

    const result = await repository.findOneAndDelete({ name: 'gone' });

    expect(model.findOneAndDelete).toHaveBeenCalledWith({ name: 'gone' });
    expect(result).toEqual(document);
  });

  it('should throw NotFoundException when delete does not match', async () => {
    model.findOneAndDelete.mockReturnValue(buildLeanChain(null));

    await expect(repository.findOneAndDelete({ name: 'missing' })).rejects.toThrow(
      NotFoundException,
    );
  });
});
