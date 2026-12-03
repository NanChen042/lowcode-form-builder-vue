<template>
  <div class="w-full">
    <ElementLabel :element="element" />

    <div class="agreement-canvas-mock rounded-lg p-1">
      <div v-if="element.options && element.options.length > 0" class="flex flex-col gap-2.5">
        <div v-for="(opt, idx) in element.options" :key="opt.value || idx" class="flex items-start gap-2.5">
          <a-checkbox disabled class="mt-0.5 flex-shrink-0" />
          <EditableText
            :model-value="getOptionLabel(opt, frameLocale)"
            :placeholder="(isTranslationFrame && getOptionLabel(opt, primaryLocale) && !isDefaultClauseLabel(getOptionLabel(opt, primaryLocale))) ? getOptionLabel(opt, primaryLocale) : t('options.declarationPlaceholder', frameLocale, { index: idx + 1 })"
            :element-id="element.id"
            field="option"
            :option-index="idx"
            :allow-empty="true"
            custom-class="option-text text-[13px] text-slate-700 leading-5 flex-1"
            @update:model-value="(val) => setOptionLabel(opt, val, frameLocale)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, type ComputedRef } from 'vue';
import type { FormElement } from '@/types/schema';
import { primaryLocale } from '@/core/store';
import { t, getOptionLabel, setOptionLabel, isDefaultClauseLabel } from '@/core/i18n';
import ElementLabel from './ElementLabel.vue';
import EditableText from '@/components/common/EditableText.vue';

defineProps<{ element: FormElement }>();

const frameLocale = inject<ComputedRef<string>>('frameLocale', computed(() => primaryLocale.value));
const isTranslationFrame = inject<ComputedRef<boolean>>('isTranslationFrame', computed(() => false));
</script>
