<template>
  <div class="space-y-3.5">
    <div v-if="element.type === 'input'" class="flex items-center justify-between py-1.5 border-t border-slate-50">
      <div class="flex items-center gap-1.5">
        <span class="text-[12px] font-medium text-slate-600">{{ t('prop.inputType') }}</span>
        <a-tooltip :content="t('prop.inputTypeTip')" position="top">
          <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
        </a-tooltip>
      </div>

      <div class="inline-flex items-center p-0.5 rounded-md bg-slate-100 border border-slate-200/80 shadow-xs select-none">
        <div role="button" tabindex="0" class="px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap" :class="(!element.inputType || element.inputType === 'text') ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'" @click="element.inputType = 'text'; markDirty();">
          {{ t('prop.inputTypeText') }}
        </div>
        <div role="button" tabindex="0" class="px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap" :class="element.inputType === 'number' ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'" @click="element.inputType = 'number'; markDirty();">
          {{ t('prop.inputTypeNumber') }}
        </div>
      </div>
    </div>

    <div v-if="element.type === 'textarea'" class="space-y-0.5">

      <div class="flex items-center justify-between py-1.5 border-t border-slate-50">
        <div class="flex items-center gap-1.5">
          <span class="text-[12px] font-medium text-slate-600">{{ t('prop.rowRange') }}</span>
          <a-tooltip :content="t('prop.rowRangeTip')" position="top">
            <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
          </a-tooltip>
        </div>
        <div class="flex items-center gap-1 select-none">
          <a-input-number v-model="textareaMinRows" :min="1" :max="10" size="mini" class="!w-[48px] !rounded-[4px] !text-[12px]" />
          <span class="text-slate-400 text-xs font-mono px-0.5">~</span>
          <a-input-number v-model="textareaMaxRows" :min="textareaMinRows || 1" :max="20" size="mini" class="!w-[48px] !rounded-[4px] !text-[12px]" />
          <span class="text-slate-500 text-[11px] min-w-[14px] ml-0.5">{{ t('prop.rowUnit') }}</span>
        </div>
      </div>


      <div class="flex items-center justify-between py-1.5 border-t border-slate-50">
        <div class="flex items-center gap-1.5">
          <span class="text-[12px] font-medium text-slate-600">{{ t('prop.maxLength') }}</span>
          <a-tooltip :content="t('prop.maxLengthTip')" position="top">
            <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
          </a-tooltip>
        </div>
        <div class="flex items-center gap-1.5 select-none">
          <a-input-number v-model="textareaMaxLength" :min="1" :max="5000" :placeholder="t('prop.defaultMaxLengthPlaceholder')" size="mini" allow-clear class="!w-[104px] !rounded-[4px] !text-[12px]">
            <template #suffix>
              <span class="text-slate-400 text-[11px] select-none">{{ t('prop.charUnit') }}</span>
            </template>
          </a-input-number>
        </div>
      </div>
    </div>

    <div v-if="element.type === 'upload'" class="space-y-2.5 pt-3 border-t border-slate-100">
      <div class="space-y-0.5">
        <div class="flex items-center justify-between py-1">
          <span class="text-xs font-medium text-slate-600">{{ t('prop.uploadMode') }}</span>
          <div class="inline-flex items-center p-0.5 rounded-md bg-slate-100 border border-slate-200/80 shadow-xs select-none">
            <div
              role="button"
              tabindex="0"
              class="px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap"
              :class="!isUploadMultiple ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'"
              @click="setUploadMode('single')"
            >
              {{ t('prop.uploadModeSingle') }}
            </div>
            <div
              role="button"
              tabindex="0"
              class="px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap"
              :class="isUploadMultiple ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'"
              @click="setUploadMode('multiple')"
            >
              {{ t('prop.uploadModeMultiple') }}
            </div>
          </div>
        </div>

        <CollapseTransition :key="`${element.id}-upload-multi`" :show="isUploadMultiple">
          <div class="flex items-center justify-between py-1 pl-1">
            <div class="flex items-center gap-1.5">
              <CornerDownRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span class="text-xs font-medium text-slate-600">{{ t('prop.uploadMaxCount') }}</span>
            </div>
            <a-input-number v-model="uploadMaxCount" :min="2" :max="5" size="mini" class="!w-[86px] !rounded-[4px] !text-xs">
              <template #suffix>
                <span class="text-slate-400 text-[11px] select-none">{{ t('prop.uploadCountUnit') }}</span>
              </template>
            </a-input-number>
          </div>
        </CollapseTransition>
      </div>

      <div class="space-y-0.5 pt-2 border-t border-slate-50">
        <div class="text-xs font-medium text-slate-600 mb-1">{{ t('prop.uploadAcceptTypes') }}</div>

        <div
          class="flex items-center justify-between py-1.5 px-1.5 -mx-1.5 rounded-[5px] hover:bg-slate-50 cursor-pointer transition-colors select-none"
          @click="toggleUploadCategory('pdf')"
        >
          <div class="flex items-center gap-2 min-w-0">
            <svg class="w-4 h-4 shrink-0 transition-all" :class="isUploadPdfEnabled ? '' : 'opacity-40 grayscale'" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path d="M179 64h468.5l223 225.5V935c0 13.807-11.193 25-25 25H179c-13.807 0-25-11.193-25-25V89c0-13.807 11.193-25 25-25z" fill="#FF4867" />
              <path d="M647.5 64v200.5c0 13.807 11.193 25 25 25h198L647.5 64z" fill="#FF97A9" />
              <path d="M691.919 812c-44.4 0-84.22-76.189-105.17-125.732-35.243-14.71-74.092-28.45-111.831-37.331-33.022 21.788-89.214 54.4-132.365 54.4-26.778 0-46.064-13.461-53.14-36.914-5.411-19.29-0.832-32.613 4.995-39.83 11.377-15.543 34.825-23.453 69.929-23.453 28.443 0 64.517 4.996 104.754 14.71 25.945-18.457 52.307-39.829 75.756-62.45-10.406-49.404-21.784-129.479 7.076-166.393 14.29-17.625 36.074-23.454 62.436-15.543 28.86 8.326 39.82 25.951 43.15 39.829 12.21 48.155-43.15 113.103-80.473 151.267 8.325 33.029 19.286 67.862 32.606 99.78 53.556 23.87 117.24 59.536 124.456 98.394 2.913 13.461-1.249 25.951-12.21 36.915-9.435 7.771-19.425 12.351-29.97 12.351zM652 728c9.768 21.74 19.081 32 23.99 32 0.76 0 1.823-0.333 3.341-1.664 1.822-1.996 1.822-3.327 1.518-4.547-1.012-5.713-9.262-15.085-28.849-25.789z m-281.922-88c-15.62 0-19.913 3.774-21.22 5.535-0.373 0.566-1.493 2.264-0.373 6.666 0.933 3.774 3.547 7.799 11.636 7.799 10.143 0 24.829-5.723 41.879-15.975-12.196-2.704-22.962-4.025-31.922-4.025zM523 620.582c9.333 2.6 19.01 5.951 28 9.418-3.264-8.551-5.898-17.449-8.13-26A629.121 629.121 0 0 1 523 620.582zM588.966 433c-3.32 0-5.649 1.229-7.745 3.511-6.173 7.783-6.872 27.386-2.097 52.489 18.111-19.427 27.953-37.275 25.507-46.813-0.35-1.404-1.398-5.676-9.842-8.134-2.33-0.702-4.076-1.053-5.823-1.053z" fill="#FFFFFF" />
            </svg>
            <div class="flex items-baseline gap-1.5 min-w-0">
              <span class="text-xs font-medium" :class="isUploadPdfEnabled ? 'text-slate-700' : 'text-slate-400'">{{ t('prop.uploadTypePdf') }}</span>
              <span class="text-[11px] text-slate-400">.pdf</span>
            </div>
          </div>
          <a-checkbox
            :model-value="isUploadPdfEnabled"
            class="pointer-events-none"
          />
        </div>

        <div
          class="flex items-center justify-between py-1.5 px-1.5 -mx-1.5 rounded-[5px] hover:bg-slate-50 cursor-pointer transition-colors select-none"
          @click="toggleUploadCategory('image')"
        >
          <div class="flex items-center gap-2 min-w-0">
            <svg class="w-4 h-4 shrink-0 transition-all" :class="isUploadImageEnabled ? '' : 'opacity-40 grayscale'" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path d="M591.644444 28.444444L910.222222 350.776889v531.911111a112.184889 112.184889 0 0 1-111.502222 112.867556H225.28A112.184889 112.184889 0 0 1 113.777778 882.744889V141.312C113.777778 78.961778 163.669333 28.444444 225.28 28.444444h366.364444z" fill="#1677FF" />
              <path d="M910.222222 350.776889h-201.443555c-61.553778 0-117.134222-56.206222-117.134223-118.499556V28.444444L910.222222 350.776889z" fill="#FFFFFF" fill-opacity=".4" />
              <path d="M461.539556 647.850667l-53.475556-71.907556c-7.168-9.557333-18.602667-9.557333-25.713778 0l-98.816 132.551111c-7.054222 9.557333-2.844444 17.237333 9.500445 17.237334h452.152889c12.288 0 16.497778-7.68 9.272888-17.180445l-156.387555-207.644444c-7.168-9.500444-18.773333-9.500444-25.941333 0l-110.592 146.944zM345.315556 430.535111c0 23.324444 19.512889 42.097778 43.406222 42.097778a42.780444 42.780444 0 0 0 43.406222-42.097778c0-23.324444-19.456-42.097778-43.406222-42.097778a42.666667 42.666667 0 0 0-43.406222 42.097778z" fill="#FFFFFF" />
            </svg>
            <div class="flex items-baseline gap-1.5 min-w-0">
              <span class="text-xs font-medium" :class="isUploadImageEnabled ? 'text-slate-700' : 'text-slate-400'">{{ t('prop.uploadTypeImage') }}</span>
              <span class="text-[11px] text-slate-400 truncate">.jpg, .jpeg, .png</span>
            </div>
          </div>
          <a-checkbox
            :model-value="isUploadImageEnabled"
            class="pointer-events-none"
          />
        </div>
      </div>

      <div class="flex items-center justify-between py-1 border-t border-slate-50">
        <span class="text-xs font-medium text-slate-600">{{ t('prop.uploadMaxSize') }}</span>
        <a-input-number v-model="uploadMaxSizeMB" :min="1" :max="10" size="mini" class="!w-[86px] !rounded-[4px] !text-xs">
          <template #suffix>
            <span class="text-slate-400 text-[11px] select-none">MB</span>
          </template>
        </a-input-number>
      </div>
    </div>

    <div v-if="element.type === 'phone'" class="space-y-2.5 pt-3.5 border-t border-slate-100">
      <a-form-item :label="t('prop.defaultDialCode')" class="mb-0">
        <a-select :model-value="selectedCountryIso" class="w-full" size="small" allow-search :trigger-props="{
          position: 'br',
          autoFitPopupWidth: false,
          autoFitPopupMinWidth: true,
          contentClass: 'dial-code-dropdown-popup'
        }" @change="onCountryIsoChange">
          <template #label="{ data }">
            <div v-if="data" class="flex items-center gap-2 text-xs font-sans">
              <span class="iti__flag shrink-0" :class="'iti__' + (data.value || 'sg')"></span>
              <span class="font-mono font-medium text-slate-800">{{ getCountryCodeByIso(data.value) }}</span>
              <span class="text-slate-600 truncate font-sans">
                {{ getCountryNameByIso(data.value) }}
              </span>
            </div>
          </template>
          <a-option v-for="item in countryPhoneRules" :key="item.iso2" :value="item.iso2" :label="`${item.code} ${getCountryRuleName(item)}`">
            <div class="flex items-center justify-between w-full text-xs font-sans py-0.5">
              <div class="flex items-center gap-2 min-w-0 flex-1 mr-2.5">
                <span class="iti__flag shrink-0" :class="'iti__' + item.iso2"></span>
                <span class="text-slate-800 font-sans text-xs truncate">
                  {{ getCountryRuleName(item) }}
                </span>
              </div>
              <span class="font-mono font-medium text-slate-400 shrink-0 text-right">{{ item.code }}</span>
            </div>
          </a-option>
        </a-select>
      </a-form-item>
    </div>

    <div v-if="['country', 'nationality'].includes(element.type)" class="pt-3.5 border-t border-slate-100">
      <div class="flex items-center justify-between py-1">
        <span class="text-[12px] font-medium text-slate-600">
          {{ element.type === 'nationality'
            ? t('prop.presetNationalities')
            : t('prop.presetCountries')
          }}
        </span>
        <a-button size="mini" type="secondary" class="!text-[12px] !h-6 !px-2 !rounded-md" @click="emit('open-country-modal')">
          <span>{{ t('prop.viewDirectory') }}</span>
          <ChevronRight class="w-3 h-3 ml-0.5 text-slate-400" />
        </a-button>
      </div>
    </div>

    <div v-if="element.type === 'alert'" class="space-y-2 pt-3.5 border-t border-slate-100">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="text-[12px] font-semibold text-slate-700 whitespace-nowrap">
            {{ t('prop.alertContentTitle') }}
          </span>
          <span v-if="isAlertContentMissing" class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-600 border border-amber-200/60 shrink-0">
            {{ t('prop.untranslated') }}
          </span>
          <a-tooltip :content="t('prop.alertContentTip')" position="top">
            <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors shrink-0" />
          </a-tooltip>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <a-dropdown position="bl" @select="handleListDropdownSelect">
            <a-button size="mini" type="secondary" class="!text-[12px] !h-6 !px-2 !rounded">
              <template #icon>
                <List class="w-3.5 h-3.5 text-slate-500" />
              </template>
              <span>{{ t('prop.alertInsertBullet') }}</span>
              <ChevronDown class="w-3 h-3 ml-1 text-slate-400" />
            </a-button>
            <template #content>
              <a-doption value="circle">{{ t('prop.alertListCircleFull') }}</a-doption>
              <a-doption value="number">{{ t('prop.alertListNumberFull') }}</a-doption>
            </template>
          </a-dropdown>

          <a-button size="mini" type="secondary" class="!text-[12px] !h-6 !px-2 !rounded" @click="insertAlertLink">
            <template #icon>
              <Link2 class="w-3.5 h-3.5 text-slate-500" />
            </template>
            <span>{{ t('prop.alertInsertLink') }}</span>
          </a-button>
        </div>
      </div>

      <a-textarea id="prop-alert-content-input" ref="alertTextareaRef" v-model="alertContentModel" :auto-size="{ minRows: 6, maxRows: 14 }" :placeholder="t('prop.alertContentPlaceholder')" class="w-full !text-[12px] font-sans" @keydown="handleAlertTextareaKeydown" />
    </div>

    <div v-if="hasOptionsConfig" class="space-y-2.5 pt-3.5 border-t border-slate-100">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5">
          <span class="text-[12px] font-semibold text-slate-700">
            {{ isClauseElement ? t('prop.clauseConfig') : t('prop.optionsConfig') }}
          </span>
          <a-tooltip :content="isClauseElement ? t('prop.clauseConfigTip') : t('prop.optionsConfigTip')" position="top">
            <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
          </a-tooltip>
        </div>
        <span class="text-[11px] text-slate-400">
          {{ isClauseElement
            ? (store.currentLocale === 'en'
              ? `${element.options?.length || 0} items`
              : `共 ${element.options?.length || 0} 条`)
            : t('common.totalOptions', undefined, { count: element.options?.length || 0 })
          }}
        </span>
      </div>

      <OptionsEditor :element="element" />

      <div v-if="element.type === 'agreement'" class="flex items-center justify-between pt-2.5 border-t border-slate-100">
        <div class="flex items-center gap-1.5">
          <span class="text-[12px] font-medium text-slate-600">{{ t('prop.showInPdf') }}</span>
          <a-tooltip :content="t('prop.showInPdfTip')" position="top">
            <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
          </a-tooltip>
        </div>
        <a-switch v-model="showAgreementInPdf" size="small" />
      </div>

      <div v-if="canStackChoices" class="mt-2 flex items-center justify-between py-1 pl-1">
        <div class="flex items-center gap-1.5 shrink-0">
          <CornerDownRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span class="text-[12px] font-medium text-slate-600 whitespace-nowrap">{{ t('prop.optionLayout') }}</span>
        </div>

        <div class="inline-flex items-center p-0.5 rounded-md bg-slate-100 border border-slate-200/80 shadow-xs shrink-0 select-none">
          <div role="button" tabindex="0" class="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap" :class="element.layout !== 'stack' ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'" @click="element.layout = 'inline'; markDirty();">
            <svg class="h-3 w-3 shrink-0" viewBox="0 0 16 16" fill="currentColor">
              <rect x="1.5" y="4" width="5.8" height="8" rx="1.2" />
              <rect x="8.7" y="4" width="5.8" height="8" rx="1.2" :opacity="element.layout !== 'stack' ? 0.7 : 0.45" />
            </svg>
            <span>{{ t('prop.layoutInline') }}</span>
          </div>

          <div role="button" tabindex="0" class="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap" :class="element.layout === 'stack' ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'" @click="element.layout = 'stack'; markDirty();">
            <svg class="h-3 w-3 shrink-0" viewBox="0 0 16 16" fill="currentColor">
              <rect x="2" y="3" width="12" height="4" rx="1.2" />
              <rect x="2" y="9" width="12" height="4" rx="1.2" :opacity="element.layout === 'stack' ? 0.7 : 0.45" />
            </svg>
            <span>{{ t('prop.layoutStack') }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="element.type === 'date'" class="space-y-0.5 pt-1.5 border-t border-slate-100">
      <div class="flex items-center justify-between py-1.5 border-t border-slate-50">
        <div class="flex items-center gap-1.5">
          <span class="text-[12px] font-medium text-slate-600">{{ t('prop.dateMode') }}</span>
          <a-tooltip :content="t('prop.dateModeTip')" position="top">
            <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
          </a-tooltip>
        </div>

        <div class="inline-flex items-center p-0.5 rounded-md bg-slate-100 border border-slate-200/80 shadow-xs select-none">
          <div role="button" tabindex="0" class="px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap" :class="(!element.dateMode || element.dateMode === 'single') ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'" @click="setDateMode('single')">
            {{ t('prop.dateModeSingle') }}
          </div>
          <div role="button" tabindex="0" class="px-2 py-0.5 rounded text-[11px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap" :class="element.dateMode === 'range' ? 'bg-[#1677ff] text-white shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-800'" @click="setDateMode('range')">
            {{ t('prop.dateModeRange') }}
          </div>
        </div>
      </div>

      <div v-if="element.dateMode !== 'range'" class="flex items-center justify-between py-1.5 border-t border-slate-50">
        <div class="flex items-center gap-1.5">
          <span class="text-[12px] font-medium text-slate-600">{{ t('prop.enableLongTerm') }}</span>
          <a-tooltip :content="t('prop.enableLongTermTip')" position="top">
            <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
          </a-tooltip>
        </div>
        <a-switch v-model="element.enableLongTerm" size="small" @change="onEnableLongTermChange" />
      </div>

      <CollapseTransition v-if="element.type === 'date' && element.dateMode !== 'range'" :key="`${element.id}-longterm`" :show="Boolean(element.enableLongTerm)">
        <div class="flex items-center justify-between py-1 pl-1">
          <div class="flex items-center gap-1.5">
            <CornerDownRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span class="text-[12px] font-medium text-slate-600">{{ t('prop.defaultLongTerm') }}</span>
            <a-tooltip :content="t('prop.defaultLongTermTip')" position="top">
              <HelpCircle class="h-3.5 w-3.5 text-slate-400 hover:text-[#1677ff] cursor-help transition-colors" />
            </a-tooltip>
          </div>
          <a-switch v-model="element.defaultLongTerm" size="small" @change="markDirty" />
        </div>
        <div class="mt-1 flex items-center justify-between py-1 pl-1">
          <div class="flex items-center gap-1.5">
            <CornerDownRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span class="text-[12px] font-medium text-slate-600">{{ t('prop.longTermOptionLabel') }}</span>
          </div>
          <a-input
            id="prop-long-term-text-input"
            v-model="longTermTextModel"
            size="small"
            class="!w-[130px]"
            :class="{ 'prop-field-focused': isFieldFocused('longTermText') }"
            :placeholder="t('common.longTerm', primaryLocale)"
            allow-clear
            @focus="setFocus('longTermText')"
            @blur="clearFocus"
            @input="markDirty"
          />
        </div>
      </CollapseTransition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';
import { Message } from '@arco-design/web-vue';
import type { FormElement } from '@/types/schema';
import { store, markDirty, isBilingual, primaryLocale } from '@/core/store';
import { t, getFieldText, setFieldText } from '@/core/i18n';
import { countryPhoneRules, getCountryPhoneRule } from '@/registry/phoneRules';
import OptionsEditor from './OptionsEditor.vue';
import CollapseTransition from '@/components/common/CollapseTransition.vue';
import {
  HelpCircle,
  CornerDownRight,
  ChevronRight,
  List,
  ChevronDown,
  Link2
} from '@lucide/vue';

const props = defineProps<{
  element: FormElement;
}>();

const emit = defineEmits<{
  (e: 'open-country-modal'): void;
}>();

const textareaMinRows = computed<number>({
  get() {
    return props.element.minRows || 3;
  },
  set(val: number) {
    const num = Number(val) || 1;
    props.element.minRows = num;
    if (props.element.maxRows && props.element.maxRows < num) {
      props.element.maxRows = num;
    }
    markDirty();
  }
});

const textareaMaxRows = computed<number>({
  get() {
    return props.element.maxRows || 6;
  },
  set(val: number) {
    const min = props.element.minRows || 1;
    const num = Number(val) || min;
    props.element.maxRows = Math.max(num, min);
    markDirty();
  }
});

const textareaMaxLength = computed<number | undefined>({
  get() {
    return props.element.maxLength;
  },
  set(val: number | undefined) {
    props.element.maxLength = val ? Number(val) : undefined;
    markDirty();
  }
});

const selectedCountryIso = computed(() => {
  if (props.element.countryCode) return props.element.countryCode.toLowerCase();
  if (props.element.dialCode) {
    return getCountryPhoneRule(props.element.dialCode).iso2;
  }
  return 'sg';
});

function getCountryRuleName(rule?: { name?: string; zh?: string }): string {
  if (!rule) return '';
  return store.currentLocale === 'en' ? (rule.name || rule.zh || '') : (rule.zh || rule.name || '');
}

function getCountryCodeByIso(iso?: string): string {
  return getCountryPhoneRule(iso).code;
}

function getCountryNameByIso(iso?: string): string {
  if (!iso) return t('common.singapore');
  const rule = getCountryPhoneRule(iso);
  return getCountryRuleName(rule);
}

function onCountryIsoChange(iso: any) {
  if (props.element.type !== 'phone') {
    markDirty();
    return;
  }
  const rule = getCountryPhoneRule(String(iso));
  props.element.countryCode = rule.iso2;
  props.element.dialCode = rule.code;
  markDirty();
}

const alertContentModel = computed({
  get() {
    return getFieldText(props.element, 'content');
  },
  set(val: string) {
    setFieldText(props.element, 'content', val);
  }
});

const isAlertContentMissing = computed(() => {
  if (!isBilingual.value || props.element.type !== 'alert') return false;
  const cur = getFieldText(props.element, 'content');
  const src = getFieldText(props.element, 'content', primaryLocale.value);
  return Boolean(src && !cur);
});

const alertTextareaRef = ref<any>(null);

function getAlertNativeTextarea(): HTMLTextAreaElement | null {
  if (alertTextareaRef.value?.$el) {
    const el = alertTextareaRef.value.$el.tagName === 'TEXTAREA'
      ? alertTextareaRef.value.$el
      : alertTextareaRef.value.$el.querySelector('textarea');
    if (el) return el;
  }
  return document.getElementById('prop-alert-content-input') as HTMLTextAreaElement | null;
}

function handleListDropdownSelect(value: any) {
  props.element.listStyle = value === 'number' ? 'number' : 'circle';
  const textarea = getAlertNativeTextarea();
  const current = alertContentModel.value || '';

  if (!textarea) {
    const prefix = current && !current.endsWith('\n') ? '\n' : '';
    const marker = value === 'number' ? '1. ' : '- ';
    alertContentModel.value = `${current}${prefix}${marker}`;
    markDirty();
    return;
  }

  const start = textarea.selectionStart ?? current.length;
  const end = textarea.selectionEnd ?? current.length;

  const lineStart = current.lastIndexOf('\n', start - 1) + 1;
  let lineEnd = current.indexOf('\n', end);
  if (lineEnd === -1) lineEnd = current.length;
  const currentLine = current.slice(lineStart, lineEnd);

  let marker = '- ';
  if (value === 'number') {
    let nextNum = 1;
    if (lineStart > 0) {
      const prevLineStart = current.lastIndexOf('\n', lineStart - 2) + 1;
      const prevLine = current.slice(prevLineStart, lineStart - 1).trim();
      const prevMatch = prevLine.match(/^(\d+)[\.、]\s*/);
      if (prevMatch) {
        nextNum = parseInt(prevMatch[1], 10) + 1;
      }
    }
    marker = `${nextNum}. `;
  }

  const existingListMatch = currentLine.match(/^(\s*)(?:[-*•]|\d+[\.、])\s*/);
  let newText = '';
  let newCursorPos = start;

  if (existingListMatch) {
    const indent = existingListMatch[1];
    const replacedLine = indent + marker + currentLine.slice(existingListMatch[0].length);
    newText = current.slice(0, lineStart) + replacedLine + current.slice(lineEnd);
    newCursorPos = lineStart + indent.length + marker.length;
  } else if (!currentLine.trim()) {
    newText = current.slice(0, lineStart) + marker + current.slice(lineEnd);
    newCursorPos = lineStart + marker.length;
  } else {
    newText = current.slice(0, lineStart) + marker + currentLine + current.slice(lineEnd);
    newCursorPos = start + marker.length;
  }

  alertContentModel.value = newText;
  markDirty();

  nextTick(() => {
    textarea.focus();
    textarea.setSelectionRange(newCursorPos, newCursorPos);
  });
}

function insertAlertLink() {
  const textarea = getAlertNativeTextarea();
  const current = alertContentModel.value || '';
  const defaultText = t('prop.alertLinkTextSample');

  if (!textarea) {
    const prefix = current && !current.endsWith('\n') && !current.endsWith(' ') ? ' ' : '';
    alertContentModel.value = `${current}${prefix}[${defaultText}](xxx.com)`;
    markDirty();
    return;
  }

  const start = textarea.selectionStart ?? current.length;
  const end = textarea.selectionEnd ?? current.length;
  const selectedText = current.slice(start, end);
  const linkText = selectedText || defaultText;
  const urlPlaceholder = 'xxx.com';
  const insertion = `[${linkText}](${urlPlaceholder})`;

  const before = current.slice(0, start);
  const after = current.slice(end);
  alertContentModel.value = `${before}${insertion}${after}`;
  markDirty();

  nextTick(() => {
    textarea.focus();
    const urlStart = start + linkText.length + 3;
    const urlEnd = urlStart + urlPlaceholder.length;
    textarea.setSelectionRange(urlStart, urlEnd);
  });
}

function handleAlertTextareaKeydown(e: KeyboardEvent) {
  if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.isComposing) {
    return;
  }

  const textarea = getAlertNativeTextarea();
  if (!textarea) return;

  const cursorPos = textarea.selectionStart;
  const current = alertContentModel.value || '';
  const textBefore = current.slice(0, cursorPos);
  const textAfter = current.slice(cursorPos);

  const lineStart = textBefore.lastIndexOf('\n') + 1;
  const currentLine = textBefore.slice(lineStart);

  const bulletMatch = currentLine.match(/^(\s*[-*•])\s*(.*)$/);
  if (bulletMatch) {
    e.preventDefault();
    const prefix = bulletMatch[1];
    const content = bulletMatch[2];
    if (!content.trim()) {
      const newText = current.slice(0, lineStart) + textAfter;
      alertContentModel.value = newText;
      markDirty();
      nextTick(() => {
        textarea.focus();
        textarea.setSelectionRange(lineStart, lineStart);
      });
    } else {
      const insertion = `\n${prefix} `;
      const newText = textBefore + insertion + textAfter;
      alertContentModel.value = newText;
      markDirty();
      nextTick(() => {
        textarea.focus();
        const newPos = cursorPos + insertion.length;
        textarea.setSelectionRange(newPos, newPos);
      });
    }
    return;
  }

  const numberMatch = currentLine.match(/^(\s*)(\d+)[\.、]\s*(.*)$/);
  if (numberMatch) {
    e.preventDefault();
    const indent = numberMatch[1];
    const num = parseInt(numberMatch[2], 10);
    const content = numberMatch[3];
    if (!content.trim()) {
      const newText = current.slice(0, lineStart) + textAfter;
      alertContentModel.value = newText;
      markDirty();
      nextTick(() => {
        textarea.focus();
        textarea.setSelectionRange(lineStart, lineStart);
      });
    } else {
      const insertion = `\n${indent}${num + 1}. `;
      const newText = textBefore + insertion + textAfter;
      alertContentModel.value = newText;
      markDirty();
      nextTick(() => {
        textarea.focus();
        const newPos = cursorPos + insertion.length;
        textarea.setSelectionRange(newPos, newPos);
      });
    }
    return;
  }
}

const isClauseElement = computed(() => {
  return props.element.type === 'signature' || props.element.type === 'agreement';
});

const hasOptionsConfig = computed(() => {
  return ['select', 'radio', 'checkbox', 'agreement'].includes(
    props.element.type
  );
});

const showAgreementInPdf = computed<boolean>({
  get: () => props.element.showInPdf === true,
  set: (val: boolean) => {
    props.element.showInPdf = Boolean(val);
    markDirty();
  }
});

const canStackChoices = computed(() => {
  return ['radio', 'checkbox'].includes(props.element.type);
});

function setDateMode(mode: 'single' | 'range') {
  props.element.dateMode = mode;
  if (mode === 'range') {
    props.element.enableLongTerm = false;
    props.element.defaultLongTerm = false;
    if (!getFieldText(props.element, 'placeholder') || getFieldText(props.element, 'placeholder') === '请选择日期') {
      setFieldText(props.element, 'placeholder', '开始日期');
    }
    if (!getFieldText(props.element, 'endPlaceholder')) {
      setFieldText(props.element, 'endPlaceholder', '截止日期');
    }
  } else {
    if (getFieldText(props.element, 'placeholder') === '开始日期') {
      setFieldText(props.element, 'placeholder', '请选择日期');
    }
  }
  markDirty();
}

function isFieldFocused(field: 'longTermText') {
  if (!store.focusedTarget) return false;
  return (
    store.focusedTarget.elementId === props.element.id &&
    store.focusedTarget.field === field
  );
}

function setFocus(field: 'longTermText') {
  store.focusedTarget = {
    elementId: props.element.id,
    field
  };
}

function clearFocus() {
  store.focusedTarget = null;
}

const longTermTextModel = computed({
  get() {
    return getFieldText(props.element, 'longTermText');
  },
  set(val: string) {
    setFieldText(props.element, 'longTermText', val);
  }
});

function onEnableLongTermChange(val: any) {
  props.element.enableLongTerm = Boolean(val);
  if (!val) {
    props.element.defaultLongTerm = false;
  }
  markDirty();
}

const UPLOAD_IMAGE_FORMATS: ('jpg' | 'jpeg' | 'png')[] = ['jpg', 'jpeg', 'png'];

function getEffectiveUploadTypes(): ('pdf' | 'jpg' | 'jpeg' | 'png')[] {
  return props.element.acceptTypes && props.element.acceptTypes.length > 0
    ? props.element.acceptTypes
    : ['pdf', ...UPLOAD_IMAGE_FORMATS];
}

const isUploadPdfEnabled = computed(() => getEffectiveUploadTypes().includes('pdf'));
const isUploadImageEnabled = computed(() =>
  UPLOAD_IMAGE_FORMATS.some(f => getEffectiveUploadTypes().includes(f))
);

function toggleUploadCategory(cat: 'pdf' | 'image') {
  const hasPdf = isUploadPdfEnabled.value;
  const hasImg = isUploadImageEnabled.value;
  const nextPdf = cat === 'pdf' ? !hasPdf : hasPdf;
  const nextImg = cat === 'image' ? !hasImg : hasImg;
  if (!nextPdf && !nextImg) {
    Message.warning(store.currentLocale === 'en' ? 'At least one file format must be selected' : '请至少保留一种允许的文件格式');
    return;
  }
  const next: ('pdf' | 'jpg' | 'jpeg' | 'png')[] = [];
  if (nextPdf) next.push('pdf');
  if (nextImg) next.push(...UPLOAD_IMAGE_FORMATS);
  props.element.acceptTypes = next;
  markDirty();
}

const isUploadMultiple = computed(() => (props.element.maxCount ?? 3) > 1);

function setUploadMode(mode: 'single' | 'multiple') {
  if (mode === 'single') {
    props.element.maxCount = 1;
  } else if ((props.element.maxCount ?? 3) <= 1) {
    props.element.maxCount = 3;
  }
  markDirty();
}

const uploadMaxCount = computed({
  get: () => Math.max(2, props.element.maxCount ?? 3),
  set: (val: number | undefined) => {
    props.element.maxCount = Math.min(5, Math.max(2, Number(val) || 2));
    markDirty();
  }
});

const uploadMaxSizeMB = computed({
  get: () => props.element.maxSizeMB ?? 10,
  set: (val: number | undefined) => {
    props.element.maxSizeMB = Math.min(10, Math.max(1, Number(val) || 1));
    markDirty();
  }
});
</script>
