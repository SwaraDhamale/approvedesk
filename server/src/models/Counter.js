import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 1000 },
});

const Counter = mongoose.model('Counter', counterSchema);

export async function getNextRequestNumber() {
  const counter = await Counter.findByIdAndUpdate(
    'requestNumber',
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // Ensure sequence starts cleanly above 1000 on first upsert
  if (counter.seq < 1001) {
    counter.seq = 1001;
    await counter.save();
  }

  return `APR-${counter.seq}`;
}

export async function syncRequestCounter(minSeq) {
  await Counter.findByIdAndUpdate(
    'requestNumber',
    { $max: { seq: minSeq } },
    { upsert: true }
  );
}
