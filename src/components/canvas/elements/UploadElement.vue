<template>
  <div class="w-full space-y-2">
    <ElementLabel :element="element" />

    <div
      class="w-full min-h-[156px] rounded-[6px] border border-slate-200 bg-white px-5 py-6 flex flex-col items-center justify-center text-center select-none pointer-events-none"
    >
      <svg v-if="isImageOnly" class="w-10 h-10 mb-2.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2.5" y="3.5" width="16.5" height="15" rx="2.5" fill="#E8F3FF" stroke="#1677FF" stroke-width="1.55" />
        <path d="M3 16L7.6 11.4C8.1 10.9 8.9 10.9 9.4 11.4L12.2 14.2L14.2 12.2C14.7 11.7 15.5 11.7 16 12.2L18.5 14.7V16C18.5 17.1 17.6 18 16.5 18H4.5C3.67 18 3 17.33 3 16.5V16Z" fill="#BBD8FF" />
        <path d="M3.2 15.8L7.6 11.4C8.1 10.9 8.9 10.9 9.4 11.4L12.2 14.2L14.2 12.2C14.7 11.7 15.5 11.7 16 12.2L18.2 14.4" stroke="#1677FF" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="7.5" cy="7.8" r="1.4" fill="#1677FF" />
        <circle cx="18.2" cy="17.2" r="4.5" fill="#1677FF" stroke="#FFFFFF" stroke-width="1.6" />
        <path d="M18.2 15.2V19.2M16.2 17.2H20.2" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" />
      </svg>
      <svg v-else class="w-10 h-10 mb-2.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6.5 19H17.5C19.985 19 22 16.985 22 14.5C22 12.15 20.198 10.22 17.896 10.017C17.434 6.62 14.523 4 11 4C7.134 4 4 7.134 4 11C4 11.205 4.009 11.408 4.026 11.608C2.809 12.313 2 13.628 2 15.125C2 17.265 3.735 19 5.875 19H6.5Z" fill="#E8F3FF" stroke="#1677FF" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M12 16V10.5M12 10.5L9.5 13M12 10.5L14.5 13" stroke="#1677FF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <div class="text-[14px] font-medium text-slate-800 leading-5">
        {{ uploadPromptText }}
      </div>
      <div class="mt-1.5 space-y-0.5 text-[12px] text-slate-400 leading-[17px]">
        <div>{{ formatLineText }}</div>
        <div>{{ limitLineText }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';
import type { FormElement } from '@/types/schema';
import { primaryLocale } from '@/core/store';
import { t, getFieldText } from '@/core/i18n';
import ElementLabel from './ElementLabel.vue';

const props = defineProps<{
  element: FormElement;
}>();

const frameLocale = inject<ComputedRef<string>>('frameLocale', computed(() => primaryLocale.value));

const uploadPromptText = computed(() => {
  const custom = getFieldText(props.element, 'placeholder', frameLocale.value).trim();
  if (custom) return custom;
  return t('upload.clickToUpload', frameLocale.value);
});

const effectiveTypes = computed(() =>
  props.element.acceptTypes && props.element.acceptTypes.length > 0
    ? props.element.acceptTypes
    : ['pdf', 'jpg', 'jpeg', 'png']
);

const isImageOnly = computed(() => !effectiveTypes.value.includes('pdf'));

const formatLineText = computed(() => {
  const sep = frameLocale.value.startsWith('zh') ? '、' : ', ';
  const fmtStr = effectiveTypes.value.map(s => s.toUpperCase()).join(sep);
  return t('upload.formatHint', frameLocale.value, { formats: fmtStr });
});

const limitLineText = computed(() => {
  const maxSize = Math.min(10, props.element.maxSizeMB || 10);
  const maxCount = Math.min(5, props.element.maxCount || 3);
  if (maxCount <= 1) {
    return t('upload.limitHintSingle', frameLocale.value, { maxSize });
  }
  return t('upload.limitHint', frameLocale.value, { maxCount, maxSize });
});
</script>
