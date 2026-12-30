import mongoose, { Document, Schema } from 'mongoose';

export const MAX_HOME_PROMISE_BAR_URL_LENGTH = 2048;
export const MAX_HOME_PROMISE_BAR_ALT_LENGTH = 200;

export type HomePromiseBarSettingsValue = {
  singletonKey: 'home_promise_bar';
  enabled: boolean;
  imageUrl: string;
  mobileImageUrl: string;
  altText: string;
};

export interface IHomePromiseBarSettingsDocument
  extends HomePromiseBarSettingsValue,
    Document {
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_HOME_PROMISE_BAR_SETTINGS: HomePromiseBarSettingsValue = {
  singletonKey: 'home_promise_bar',
  enabled: false,
  imageUrl: '',
  mobileImageUrl: '',
  altText: '',
};

const HomePromiseBarSettingsSchema = new Schema<IHomePromiseBarSettingsDocument>(
  {
    singletonKey: {
      type: String,
      enum: ['home_promise_bar'],
      default: 'home_promise_bar',
      unique: true,
      index: true,
      immutable: true,
    },
    enabled: {
      type: Boolean,
      default: DEFAULT_HOME_PROMISE_BAR_SETTINGS.enabled,
      required: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [
        MAX_HOME_PROMISE_BAR_URL_LENGTH,
        `Image URL cannot exceed ${MAX_HOME_PROMISE_BAR_URL_LENGTH} characters`,
      ],
    },
    mobileImageUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [
        MAX_HOME_PROMISE_BAR_URL_LENGTH,
        `Mobile image URL cannot exceed ${MAX_HOME_PROMISE_BAR_URL_LENGTH} characters`,
      ],
    },
    altText: {
      type: String,
      trim: true,
      default: '',
      maxlength: [
        MAX_HOME_PROMISE_BAR_ALT_LENGTH,
        `Alt text cannot exceed ${MAX_HOME_PROMISE_BAR_ALT_LENGTH} characters`,
      ],
    },
  },
  { timestamps: true }
);

HomePromiseBarSettingsSchema.pre('validate', function requireImageWhenEnabled() {
  if (this.enabled && !this.imageUrl?.trim()) {
    throw new Error('Upload a strip image before enabling the promise bar');
  }
});

export const HomePromiseBarSettings =
  mongoose.models.HomePromiseBarSettings ||
  mongoose.model<IHomePromiseBarSettingsDocument>(
    'HomePromiseBarSettings',
    HomePromiseBarSettingsSchema
  );

export default HomePromiseBarSettings;
