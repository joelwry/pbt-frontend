import { User } from '@/modules/users/schemas/User.schema';
import { NotFoundError, ConflictError } from '@/core/errors/AppError';

export async function reactivateMember(id: string) {
  // Mongoose's normal find middleware hides soft-deleted users. Use the native
  // collection API to locate and restore exactly the requested member.
  const user = await User.collection.findOneAndUpdate(
    { _id: new (require('mongoose').Types.ObjectId)(id), role: 'member', deletedAt: { $exists: true } },
    { $set: { isActive: true }, $unset: { deletedAt: '', activeSessionId: '' } },
    { returnDocument: 'after' }
  );
  if (user.value) return user.value;
  const active = await User.findOne({ _id: id, role: 'member' });
  if (!active) throw new NotFoundError('Member not found');
  if (active.isActive) throw new ConflictError('Member is already active');
  active.isActive = true;
  await active.save();
  return active;
}
