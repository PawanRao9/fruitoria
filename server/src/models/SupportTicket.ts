import mongoose, { Schema, Document } from 'mongoose';

export interface ISupportTicket extends Document {
  ticketNumber: string;
  user?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  orderNumber?: string;
  category: 'order_complaint' | 'missing_item' | 'damaged_fruit' | 'refund_request' | 'general' | 'feedback';
  subject: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  messages: {
    senderRole: 'customer' | 'support_agent';
    senderName: string;
    message: string;
    timestamp: Date;
  }[];
  createdAt: Date;
}

const supportTicketSchema = new Schema<ISupportTicket>(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    orderNumber: String,
    category: {
      type: String,
      enum: ['order_complaint', 'missing_item', 'damaged_fruit', 'refund_request', 'general', 'feedback'],
      default: 'general',
    },
    subject: { type: String, required: true },
    status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    messages: [
      {
        senderRole: { type: String, enum: ['customer', 'support_agent'], required: true },
        senderName: { type: String, required: true },
        message: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const SupportTicket = mongoose.model<ISupportTicket>('SupportTicket', supportTicketSchema);
