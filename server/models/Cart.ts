import mongoose, { Document, Schema } from 'mongoose';

export interface ICartItem {
  product: mongoose.Types.ObjectId;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
  total: number;
  calculateTotal(): number;
}

const cartItemSchema = new Schema<ICartItem>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 },
  subtotal: {
    type: Number,
    required: true,
    default: function (this: ICartItem) {
      return this.price * this.quantity;
    }
  }
});

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [cartItemSchema],
    total: { type: Number, default: 0 }
  },
  { timestamps: true }
);

cartSchema.methods.calculateTotal = function (this: ICart): number {
  this.items.forEach((item) => {
    item.subtotal = item.price * item.quantity;
  });
  this.total = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  return this.total;
};

cartSchema.pre('save', function (next) {
  this.calculateTotal();
  next();
});

export default mongoose.model<ICart>('Cart', cartSchema);
