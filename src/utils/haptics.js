import { Haptics, ImpactStyle } from '@capacitor/haptics';

const isNative = () => {
    return window.Capacitor && window.Capacitor.isNativePlatform();
};

export const hapticImpactLight = async () => {
    if (isNative()) {
        await Haptics.impact({ style: ImpactStyle.Light });
    }
};

export const hapticImpactMedium = async () => {
    if (isNative()) {
        await Haptics.impact({ style: ImpactStyle.Medium });
    }
};

export const hapticSuccess = async () => {
    if (isNative()) {
        await Haptics.notification({ type: 'success' });
    }
};

export const hapticSelection = async () => {
    if (isNative()) {
        await Haptics.selectionStart();
        await Haptics.selectionChanged();
        await Haptics.selectionEnd();
    }
};
