<template>
  <div v-if="isFieldVisible" class="preview-field w-full mb-4.5 transition-all duration-200" :data-type="field.type" :data-error="Boolean(error)" :class="{
    'has-error': Boolean(error),
    'pl-3 border-l-2 border-blue-200/90 rounded-l': fieldDepth === 1,
    'pl-5 border-l-2 border-blue-400 rounded-l': fieldDepth >= 2,
  }">
    <template v-if="field.type === 'alert'">
      <div class="w-full overflow-hidden rounded-xl border border-[#bae0ff] bg-[#f0f7ff]/90 p-4 shadow-[0_1px_3px_rgba(22,119,255,0.06)] border-t-[3.5px] border-t-[#1677ff] mb-4">
        <div v-if="field.showLabel !== false" class="flex items-center gap-2 mb-2.5">
          <Info class="h-4 w-4 text-[#1677ff] shrink-0" />
          <span class="text-[14px] font-bold text-slate-800 leading-5">{{
            localizedLabel || t("common.notice", previewLoc)
          }}</span>
        </div>
        <div v-if="alertSegments.length > 0" class="space-y-2 text-[13px] leading-5 text-slate-700">
          <template v-for="seg in alertSegments" :key="seg.id">
            <div v-if="seg.type === 'spacer'" class="h-1.5"></div>

            <p v-else-if="seg.type === 'bullet'" class="m-0 flex items-start gap-1.5">
              <span v-if="
                seg.listType === 'number' ||
                (!seg.listType && field.listStyle === 'number')
              " class="shrink-0 font-semibold text-[#1677ff] text-[13px] leading-5 tabular-nums select-none">
                {{ seg.orderIndex || 1 }}.
              </span>
              <span v-else class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1677ff]"></span>
              <span class="flex-1 break-words leading-relaxed" v-html="seg.html || '&nbsp;'"></span>
            </p>

            <p v-else class="m-0 break-words leading-relaxed" v-html="seg.html"></p>
          </template>
        </div>
        <div v-else class="text-[12px] text-slate-400 italic py-1">
          {{ t("prop.alertEmptyContentPlaceholder", previewLoc) }}
        </div>
      </div>
    </template>

    <template v-else>
      <div v-if="field.showLabel !== false" class="component-label mb-1.5 text-[13px] font-semibold text-slate-800 leading-5">
        <span v-if="isFieldRequired" class="req-star text-[#ff4d4f] font-bold mr-1 inline select-none">*</span><span class="label-text inline break-words">{{
          localizedLabel || t("common.untitledField", previewLoc)
        }}</span>
        <span v-if="field.helpPosition !== 'bottom' && localizedHelp" class="field-help text-[11px] text-slate-400 font-normal ml-1.5 inline">{{ localizedHelp }}</span>

        <div v-if="field.helpPosition === 'bottom' && localizedHelp" class="field-help-bottom text-[11px] text-slate-400 font-normal mt-0.5 leading-4">
          {{ localizedHelp }}
        </div>
      </div>

      <a-input-number v-if="field.type === 'input' && field.inputType === 'number'" v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" :hide-button="true" @change="handleFieldInput" />
      <a-input v-else-if="field.type === 'input'" v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" allow-clear @input="handleFieldInput" />

      <a-input v-else-if="field.type === 'email'" v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" allow-clear @input="handleFieldInput">
        <template #prefix>
          <Mail class="h-3.5 w-3.5 text-slate-400" />
        </template>
      </a-input>

      <IntlTelInput v-else-if="field.type === 'phone'" v-model="formData[field.key]" v-model:dial-code="phoneDialCode" v-model:country-code="phoneCountryCode" :custom-placeholder="localizedPlaceholder" :locale="previewLoc" :required="isFieldRequired" :strict="true" :error="Boolean(error)" :error-message="error" @change="handlePhoneChange" />

      <a-textarea v-else-if="field.type === 'textarea'" :key="`${field.id}-${field.minRows || 3}-${field.maxRows || 6}-${field.maxLength ?? 800}`" v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" :auto-size="{
        minRows: field.minRows || 3,
        maxRows: field.maxRows || 6,
      }" :max-length="field.maxLength ?? 800" :show-word-limit="true" @input="handleFieldInput" />

      <a-select v-else-if="field.type === 'select' && field.multiple" v-model="selectedTags" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" multiple :limit="field.maxSelections || undefined" :max-tag-count="field.maxSelections || 3" allow-clear allow-search @change="handleFieldInput">
        <a-option v-for="(opt, idx) in field.options" :key="idx" :value="opt.value">
          {{ getLocalizedOptionLabel(opt, previewLoc) }}
        </a-option>
      </a-select>

      <a-select v-else-if="field.type === 'select'" v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" allow-clear allow-search @change="handleFieldInput">
        <a-option v-for="(opt, idx) in field.options" :key="idx" :value="opt.value">
          {{ getLocalizedOptionLabel(opt, previewLoc) }}
        </a-option>
      </a-select>

      <a-select v-else-if="
        (field.type === 'country' || field.type === 'nationality') &&
        field.multiple
      " v-model="selectedTags" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" multiple :limit="field.maxSelections || undefined" :max-tag-count="field.maxSelections || 3" :options="countrySelectOptions" :virtual-list-props="{ height: 240 }" :filter-option="filterCountryOption" allow-clear allow-search @change="handleFieldInput">
        <template #label="{ data }">
          <span class="inline-flex items-center gap-1.5">
            <span class="iti__flag shrink-0" :class="'iti__' + (data.value ? String(data.value).toLowerCase() : 'sg')
              "></span>
            <span>{{ data.label }}</span>
          </span>
        </template>
        <template #option="{ data }">
          <div class="flex items-center gap-2 w-full text-xs font-sans">
            <span class="iti__flag shrink-0" :class="'iti__' + (data.value ? String(data.value).toLowerCase() : 'sg')
              "></span>
            <span class="font-medium text-slate-800">{{ data.label }}</span>
          </div>
        </template>
      </a-select>

      <a-select v-else-if="field.type === 'country' || field.type === 'nationality'" v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" :options="countrySelectOptions" :virtual-list-props="{ height: 240 }" :filter-option="filterCountryOption" allow-clear allow-search @change="handleFieldInput">
        <template #label="{ data }">
          <span class="inline-flex items-center gap-1.5">
            <span class="iti__flag shrink-0" :class="'iti__' + (data.value ? String(data.value).toLowerCase() : 'sg')
              "></span>
            <span>{{ data.label }}</span>
          </span>
        </template>
        <template #option="{ data }">
          <div class="flex items-center gap-2 w-full text-xs font-sans">
            <span class="iti__flag shrink-0" :class="'iti__' + (data.value ? String(data.value).toLowerCase() : 'sg')
              "></span>
            <span class="font-medium text-slate-800">{{ data.label }}</span>
          </div>
        </template>
      </a-select>

      <div v-else-if="field.type === 'radio'" class="w-full py-0.5">
        <div class="choice-group flex flex-wrap" :class="field.layout === 'stack'
            ? 'flex-col gap-2.5'
            : 'flex-row gap-x-5 gap-y-2.5'
          ">
          <label v-for="(opt, idx) in field.options" :key="opt.value || idx" class="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] text-slate-800 group" @click="
            formData[field.key] = opt.value;
          handleFieldInput();
          ">
            <span class="flex items-center justify-center w-4 h-4 rounded-full border transition-all shrink-0" :class="formData[field.key] === opt.value
                ? 'border-[#1677ff] bg-[#1677ff]'
                : error
                  ? 'border-red-400 bg-white group-hover:border-red-500'
                  : 'border-slate-300 bg-white group-hover:border-blue-400'
              ">
              <span v-if="formData[field.key] === opt.value" class="w-1.5 h-1.5 rounded-full bg-white"></span>
            </span>
            <span>{{ getLocalizedOptionLabel(opt, previewLoc) }}</span>
          </label>
        </div>
      </div>

      <div v-else-if="field.type === 'checkbox'" class="w-full py-0.5">
        <div class="choice-group flex flex-wrap" :class="field.layout === 'stack'
            ? 'flex-col gap-2.5'
            : 'flex-row gap-x-5 gap-y-2.5'
          ">
          <label v-for="(opt, idx) in field.options" :key="opt.value || idx" class="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] text-slate-800 group" @click="toggleCheckbox(opt.value)">
            <span class="flex items-center justify-center w-4 h-4 rounded border transition-all shrink-0" :class="selectedTags.includes(opt.value)
                ? 'border-[#1677ff] bg-[#1677ff] text-white'
                : error
                  ? 'border-red-400 bg-white group-hover:border-red-500'
                  : 'border-slate-300 bg-white group-hover:border-blue-400'
              ">
              <svg v-if="selectedTags.includes(opt.value)" class="w-2.5 h-2.5 text-white stroke-[2.5]" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span>{{ getLocalizedOptionLabel(opt, previewLoc) }}</span>
          </label>
        </div>
      </div>

      <div v-else-if="field.type === 'date'" class="w-full">
        <div class="flex items-center gap-2.5">
          <div class="flex-1 min-w-0">
            <a-range-picker v-if="field.dateMode === 'range'" v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="[
              localizedPlaceholder || t('common.startDate', previewLoc),
              localizedEndPlaceholder || t('common.endDate', previewLoc),
            ]" @change="handleFieldInput" />
            <a-input v-else-if="isLongTermChecked" :model-value="localizedLongTermText || t('common.longTermValid', previewLoc)
              " disabled class="w-full !bg-slate-50 !text-slate-600 font-medium select-none">
              <template #suffix>
                <Calendar class="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </template>
            </a-input>
            <a-date-picker v-else v-model="formData[field.key]" class="w-full" :error="Boolean(error)" :placeholder="localizedPlaceholder" @change="handleFieldInput" />
          </div>

          <div v-if="field.enableLongTerm && field.dateMode !== 'range'" class="flex-shrink-0 flex items-center">
            <a-checkbox v-model="isLongTermChecked" class="!m-0 select-none" @change="onLongTermChange">
              <span class="text-[13px] font-medium text-slate-700">
                {{ localizedLongTermText || t("common.longTerm", previewLoc) }}
              </span>
            </a-checkbox>
          </div>
        </div>
      </div>

      <div v-else-if="field.type === 'upload'" class="w-full space-y-1.5" :data-error="Boolean(error) ? 'true' : undefined">
        <input ref="previewFileInputRef" type="file" class="hidden" :accept="uploadAcceptAttr" :multiple="(field.maxCount || 3) > 1" @change="handlePreviewFileChange" />

        <!-- 1A. 单文件模式且上传的是图片：满幅铺满预览（顶部对齐，防长图留白，点击看全图） -->
        <div v-if="
          Math.min(5, field.maxCount || 3) === 1 &&
          previewUploadedFiles.length === 1 &&
          ['jpg', 'jpeg', 'png'].includes(previewUploadedFiles[0].ext)
        " class="relative w-full h-[168px] rounded-[6px] border bg-slate-50 overflow-hidden cursor-pointer group" :class="error ? 'border-[#f53f3f]' : 'border-slate-200/90'" @click="openPreviewUploadedFile(previewUploadedFiles[0])">
          <img :src="previewUploadedFiles[0].url" :alt="previewUploadedFiles[0].name" class="w-full h-full object-cover object-top" />
          <button type="button" class="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer" @click.stop="removePreviewFile(previewUploadedFiles[0].id)">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <!-- 1B. 多文件 + 仅图片模式：Vant 原生尺寸 80x80 照片墙（右上角 1/4 圆角叉 + 浅灰相机添加格） -->
        <div v-else-if="
          Math.min(5, field.maxCount || 3) > 1 &&
          !uploadAllowedFormats.includes('pdf') &&
          previewUploadedFiles.length > 0
        " class="w-full flex flex-wrap gap-2">
          <div v-for="(item, idx) in previewUploadedFiles" :key="item.id || idx" class="relative w-20 h-20 shrink-0 rounded-[2px] bg-[#f7f8fa] overflow-hidden cursor-pointer group" @click="openPreviewUploadedFile(item)">
            <img :src="item.url" :alt="item.name" class="w-full h-full object-cover" />
            <button type="button" class="absolute top-0 right-0 w-[16px] h-[16px] bg-black/70 hover:bg-black/85 rounded-bl-[12px] text-white flex items-center justify-center pl-[2px] pb-[2px] transition-colors cursor-pointer border-0" @click.stop="removePreviewFile(item.id)">
              <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <button v-if="previewUploadedFiles.length < Math.min(5, field.maxCount || 3)" type="button" class="w-20 h-20 shrink-0 rounded-[2px] bg-[#f7f8fa] hover:bg-[#f2f3f5] active:bg-[#ebedf0] flex items-center justify-center cursor-pointer select-none transition-colors border-0" @click="triggerPreviewFileSelect">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="#dcdee0" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.4 4L7.8 6H5C3.9 6 3 6.9 3 8V18C3 19.1 3.9 20 5 20H19C20.1 20 21 19.1 21 18V8C21 6.9 20.1 6 19 6H16.2L14.6 4H9.4ZM12 9C14.21 9 16 10.79 16 13C16 15.21 14.21 17 12 17C9.79 17 8 15.21 8 13C8 10.79 9.79 9 12 9ZM12 10.8C10.78 10.8 9.8 11.78 9.8 13C9.8 14.22 10.78 15.2 12 15.2C13.22 15.2 14.2 14.22 14.2 13C14.2 11.78 13.22 10.8 12 10.8Z" />
            </svg>
          </button>
        </div>

        <!-- 1C. 单文件 PDF 或多文件含 PDF 模式：单容器细线列表 + 底部内嵌继续添加条 -->
        <div v-else-if="previewUploadedFiles.length > 0" class="w-full rounded-[6px] border bg-white overflow-hidden divide-y divide-slate-100" :class="error ? 'border-[#f53f3f]' : 'border-slate-200/90'">
          <div v-for="(item, idx) in previewUploadedFiles" :key="item.id || idx" class="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50/70 transition-colors group">
            <!-- 32x32 缩略图 / PDF 专属图标（点击预览） -->
            <div class="w-8 h-8 rounded-[5px] shrink-0 overflow-hidden flex items-center justify-center cursor-pointer" :class="['jpg', 'jpeg', 'png'].includes(item.ext) ? 'border border-slate-200/80 bg-slate-50' : ''" @click="openPreviewUploadedFile(item)">
              <img v-if="['jpg', 'jpeg', 'png'].includes(item.ext)" :src="item.url" :alt="item.name" class="w-full h-full object-cover" />
              <svg v-else class="w-7 h-7" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                <path d="M179 64h468.5l223 225.5V935c0 13.807-11.193 25-25 25H179c-13.807 0-25-11.193-25-25V89c0-13.807 11.193-25 25-25z" fill="#FF4867" />
                <path d="M647.5 64v200.5c0 13.807 11.193 25 25 25h198L647.5 64z" fill="#FF97A9" />
                <path d="M691.919 812c-44.4 0-84.22-76.189-105.17-125.732-35.243-14.71-74.092-28.45-111.831-37.331-33.022 21.788-89.214 54.4-132.365 54.4-26.778 0-46.064-13.461-53.14-36.914-5.411-19.29-0.832-32.613 4.995-39.83 11.377-15.543 34.825-23.453 69.929-23.453 28.443 0 64.517 4.996 104.754 14.71 25.945-18.457 52.307-39.829 75.756-62.45-10.406-49.404-21.784-129.479 7.076-166.393 14.29-17.625 36.074-23.454 62.436-15.543 28.86 8.326 39.82 25.951 43.15 39.829 12.21 48.155-43.15 113.103-80.473 151.267 8.325 33.029 19.286 67.862 32.606 99.78 53.556 23.87 117.24 59.536 124.456 98.394 2.913 13.461-1.249 25.951-12.21 36.915-9.435 7.771-19.425 12.351-29.97 12.351zM652 728c9.768 21.74 19.081 32 23.99 32 0.76 0 1.823-0.333 3.341-1.664 1.822-1.996 1.822-3.327 1.518-4.547-1.012-5.713-9.262-15.085-28.849-25.789z m-281.922-88c-15.62 0-19.913 3.774-21.22 5.535-0.373 0.566-1.493 2.264-0.373 6.666 0.933 3.774 3.547 7.799 11.636 7.799 10.143 0 24.829-5.723 41.879-15.975-12.196-2.704-22.962-4.025-31.922-4.025zM523 620.582c9.333 2.6 19.01 5.951 28 9.418-3.264-8.551-5.898-17.449-8.13-26A629.121 629.121 0 0 1 523 620.582zM588.966 433c-3.32 0-5.649 1.229-7.745 3.511-6.173 7.783-6.872 27.386-2.097 52.489 18.111-19.427 27.953-37.275 25.507-46.813-0.35-1.404-1.398-5.676-9.842-8.134-2.33-0.702-4.076-1.053-5.823-1.053z" fill="#FFFFFF" />
              </svg>
            </div>

            <!-- 文件名 + 克制次级大小（点击预览） -->
            <div class="min-w-0 flex-1 flex items-baseline justify-between gap-2 cursor-pointer" @click="openPreviewUploadedFile(item)">
              <span class="text-[12.5px] text-slate-700 truncate leading-snug">
                {{ item.name }}
              </span>
              <span class="text-[11px] text-slate-400 tabular-nums shrink-0">
                {{ formatPreviewFileSize(item.size) }}
              </span>
            </div>

            <!-- 极简关闭移除按钮 -->
            <button type="button" class="w-5 h-5 rounded text-slate-300 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center shrink-0 transition-colors cursor-pointer" @click="removePreviewFile(item.id)">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <!-- 底部内嵌添加行（未达上限时显示） -->
          <button v-if="
            previewUploadedFiles.length < Math.min(5, field.maxCount || 3)
          " type="button" class="w-full flex items-center justify-between px-3 py-2 bg-[#fafbfc] hover:bg-[#f5f9ff] text-[12px] text-slate-500 hover:text-[#1677ff] transition-colors cursor-pointer select-none" @click="triggerPreviewFileSelect">
            <span class="inline-flex items-center gap-1.5 font-medium">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              {{
                localizedPlaceholder || t("upload.clickToUpload", previewLoc)
              }}
            </span>
            <span class="text-[11px] text-slate-400 tabular-nums">
              {{ previewUploadedFiles.length }} /
              {{ Math.min(5, field.maxCount || 3) }}
            </span>
          </button>
        </div>

        <!-- 空态：纯白无底色大气居中上传区 -->
        <div v-else class="w-full min-h-[156px] rounded-[6px] border px-5 py-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors select-none" :class="error
            ? 'border-[#f53f3f] bg-red-50/15'
            : 'border-slate-200 bg-white hover:border-[#1677ff]/70'
          " @click="triggerPreviewFileSelect">
          <svg v-if="!uploadAllowedFormats.includes('pdf')" class="w-10 h-10 mb-2.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
            {{ localizedPlaceholder || t("upload.clickToUpload", previewLoc) }}
          </div>
          <div class="mt-1.5 space-y-0.5 text-[12px] text-slate-400 leading-[17px]">
            <div>{{ previewFormatLine }}</div>
            <div>{{ previewLimitLine }}</div>
          </div>
        </div>

        <div v-if="previewUploadWarn" class="text-[11px] font-medium text-[#f53f3f]">
          {{ previewUploadWarn }}
        </div>

        <!-- 预览端图片大图弹窗 -->
        <a-image-preview v-model:visible="previewLightboxVisible" :src="previewLightboxUrl" />
      </div>

      <div v-else-if="field.type === 'agreement'" class="w-full space-y-2" :data-error="Boolean(error) ? 'true' : undefined">
        <label
          v-for="(opt, idx) in (field.options || [])"
          :key="opt.value || idx"
          class="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer select-none group"
          @click.prevent="toggleAgreementOption(opt.value || String(idx))"
        >
          <span
            class="mt-0.5 flex items-center justify-center w-4 h-4 rounded border shrink-0 transition-all"
            :class="isAgreementChecked(opt.value || String(idx))
              ? 'border-[#1677ff] bg-[#1677ff] text-white shadow-xs'
              : error
                ? 'border-red-400 bg-white ring-2 ring-red-100'
                : 'border-slate-300 bg-white group-hover:border-blue-400'"
          >
            <svg v-if="isAgreementChecked(opt.value || String(idx))" class="w-2.5 h-2.5 text-white stroke-[2.5]" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="flex-1 text-[13px] leading-5 text-slate-700 break-words whitespace-normal font-normal">
            {{ getLocalizedOptionLabel(opt, previewLoc) }}
          </span>
        </label>
      </div>

      <div v-else-if="field.type === 'signature'" class="w-full space-y-3">
        <div v-if="field.options && field.options.length" class="space-y-1.5">
          <div class="space-y-2">
            <label v-for="(opt, idx) in field.options" :key="opt.value || idx" class="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer select-none group" @click.prevent="toggleDeclaration(idx)">
              <span class="mt-0.5 flex items-center justify-center w-4 h-4 rounded border shrink-0 transition-all" :class="isDeclarationChecked(idx)
                  ? 'border-[#1677ff] bg-[#1677ff] text-white shadow-xs'
                  : declarationError
                    ? 'border-red-400 bg-white ring-2 ring-red-100'
                    : 'border-slate-300 bg-white group-hover:border-blue-400'
                ">
                <svg v-if="isDeclarationChecked(idx)" class="w-2.5 h-2.5 text-white stroke-[2.5]" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                  <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <span class="flex-1 text-[13px] leading-5 text-slate-700 break-words whitespace-normal font-normal">
                {{ getLocalizedOptionLabel(opt, previewLoc) }}
              </span>
            </label>
          </div>

          <transition enter-active-class="transition-all duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition-all duration-100 ease-in" leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-1">
            <div v-if="declarationError" class="mt-1 text-[11px] font-medium text-[#f53f3f] flex items-center gap-1 leading-tight">
              <svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{{ declarationError }}</span>
            </div>
          </transition>
        </div>

        <div class="space-y-1.5">
          <div v-if="
            field.showSignPrompt !== false &&
            (localizedPlaceholder || field.required)
          " class="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
            <span v-if="field.required" class="text-[#ff4d4f] font-bold mr-0.5">*</span>
            <span>{{
              localizedPlaceholder || t("preview.signatureArea", previewLoc)
            }}</span>
          </div>

          <div class="relative h-28 w-full rounded-lg border border-dashed flex items-center justify-center text-xs select-none cursor-pointer transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.01)]" :class="formData[field.key]
              ? 'border-emerald-400 bg-emerald-50/30 text-emerald-700 font-serif'
              : signatureError
                ? 'border-red-400 bg-red-50/25 ring-2 ring-red-100/80'
                : 'border-slate-300 bg-white hover:border-[#1677ff] hover:bg-blue-50/20'
            " @click="toggleSignature">
            <template v-if="formData[field.key]">
              <span class="text-base italic font-semibold text-slate-800 tracking-wider font-serif">
                {{ t("common.signed", previewLoc) }}
              </span>
              <button type="button" class="absolute right-2.5 bottom-2.5 w-6 h-6 flex items-center justify-center rounded bg-white hover:bg-slate-50 text-slate-400 hover:text-red-500 border border-slate-200 shadow-xs transition-colors cursor-pointer" :title="t('common.clearSignature', previewLoc)" @click.stop="clearSignature">
                <Eraser class="w-3.5 h-3.5" />
              </button>
            </template>
            <template v-else>
              <span class="flex items-center gap-1.5 text-xs transition-colors" :class="signatureError ? 'text-red-500 font-medium' : 'text-slate-400'
                ">
                <PenLine class="w-3.5 h-3.5" :class="signatureError ? 'text-red-500' : 'opacity-60'" />
                <span>{{
                  localizedSignPlaceholder ||
                  (previewLoc === "zh" || previewLoc === "zh-Hant"
                    ? "请在此处手写签名"
                    : "Please sign here")
                }}</span>
              </span>
            </template>
          </div>

          <transition enter-active-class="transition-all duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition-all duration-100 ease-in" leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-1">
            <div v-if="signatureError" class="mt-1 text-[11px] font-medium text-[#f53f3f] flex items-center gap-1 leading-tight">
              <svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{{ signatureError }}</span>
            </div>
          </transition>
        </div>
      </div>

      <transition enter-active-class="transition-all duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition-all duration-100 ease-in" leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-1">
        <div v-if="error && field.type !== 'phone' && field.type !== 'signature'" class="mt-1 text-[11px] font-medium text-[#f53f3f] flex items-center gap-1 leading-tight">
          <svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{{ error }}</span>
        </div>
      </transition>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import type { FormElement } from "@/types/schema";
import { t, getLocalizedFieldText, getLocalizedOptionLabel } from "@/core/i18n";
import { store, primaryLocale } from "@/core/store";
import { parseMultiValue, stringifyMultiValue } from "@/utils/helpers";
import { Info, Mail, Eraser, PenLine, Calendar } from "@lucide/vue";
import IntlTelInput from "@/components/common/IntlTelInput.vue";
import {
  defaultCountryOptions,
  defaultNationalityOptions,
} from "@/registry/components";
import { parseAlertContent } from "@/utils/alertParser";

const props = defineProps<{
  field: FormElement;
  allFields?: FormElement[];
  formData: Record<string, any>;
  error?: string;
  errors?: Record<string, string>;
}>();

const previewLoc = computed(() => store.previewLocale || primaryLocale.value);

const localizedAlertContent = computed(() => {
  return getLocalizedFieldText(props.field, "content", previewLoc.value);
});

const alertSegments = computed(() => {
  return parseAlertContent(localizedAlertContent.value, props.field.listStyle);
});

const resolvedCountryOptions = computed(() => {
  if (props.field.options && props.field.options.length > 0) {
    return props.field.options;
  }
  return props.field.type === "nationality"
    ? defaultNationalityOptions
    : defaultCountryOptions;
});

const countrySelectOptions = computed(() => {
  return resolvedCountryOptions.value.map((opt) => {
    const label = getLocalizedOptionLabel(opt, previewLoc.value);
    return {
      value: opt.value,
      label: label,
      label_en: opt.i18n?.en?.label || opt.value,
      rawOption: opt,
    };
  });
});

function filterCountryOption(input: string, option: any): boolean {
  if (!input) return true;
  const q = input.trim().toLowerCase();
  const val = String(option.value || "").toLowerCase();
  const label = String(option.label || "").toLowerCase();
  const labelEn = String(
    option.label_en || option.rawOption?.i18n?.en?.label || "",
  ).toLowerCase();
  return val.includes(q) || label.includes(q) || labelEn.includes(q);
}

const emit = defineEmits<{
  (e: "clear-error", key: string): void;
}>();

const fieldDepth = computed(() => {
  if (!props.field.linkage?.conditions?.length) return 0;
  let depth = 0;
  let current: FormElement | undefined = props.field;
  const visited = new Set<string>();
  const fields = props.allFields || store.pages.flatMap((p) => p.fields || []);
  while (current?.linkage?.conditions?.[0]?.fieldKey) {
    const parentKey: string = current.linkage.conditions[0].fieldKey;
    if (visited.has(parentKey)) break;
    visited.add(parentKey);
    const parent: FormElement | undefined = fields.find(
      (f) => f.key === parentKey,
    );
    if (!parent) break;
    depth++;
    current = parent;
  }
  return depth;
});

function checkElementVisible(
  target: FormElement | undefined,
  fields: FormElement[],
  visited = new Set<string>(),
): boolean {
  if (!target) return true;
  const conds = target.linkage?.conditions;
  if (!conds || conds.length === 0) return true;
  if (visited.has(target.key)) return true;
  const nextVisited = new Set(visited);
  nextVisited.add(target.key);

  const evaluateCondition = (cond: {
    fieldKey: string;
    value: string;
  }): boolean => {
    const parentField = fields.find((f) => f.key === cond.fieldKey);
    if (parentField && !checkElementVisible(parentField, fields, nextVisited)) {
      return false;
    }
    const parentVal = props.formData[cond.fieldKey];
    if (parentVal === cond.value) return true;
    if (Array.isArray(parentVal)) return parentVal.includes(cond.value);
    if (typeof parentVal === "string" && parentVal) {
      return parseMultiValue(parentVal).includes(cond.value);
    }
    return false;
  };

  return target.linkage?.logic === "or"
    ? conds.some(evaluateCondition)
    : conds.every(evaluateCondition);
}

const isFieldVisible = computed<boolean>(() => {
  const fields = props.allFields || store.pages.flatMap((p) => p.fields || []);
  return checkElementVisible(props.field, fields);
});

function handleFieldInput() {
  emit("clear-error", props.field.key);
}

const declarationError = computed(() => {
  if (props.field.type !== "signature") return "";
  return (
    props.errors?.[`${props.field.key}_declaration`] ||
    (props.error &&
      props.field.declarationRequired &&
      !props.formData[`${props.field.key}_declared`]
      ? props.error
      : "")
  );
});

const signatureError = computed(() => {
  if (props.field.type !== "signature") return "";
  return (
    props.errors?.[`${props.field.key}_signature`] ||
    (props.error && props.field.required && !props.formData[props.field.key]
      ? props.error
      : "")
  );
});

function toggleCheckbox(val: string) {
  const current = [...selectedTags.value];
  const idx = current.indexOf(val);
  if (idx > -1) {
    current.splice(idx, 1);
  } else {
    if (props.field.maxSelections === 1) {
      selectedTags.value = [val];
      handleFieldInput();
      return;
    }
    if (
      props.field.maxSelections &&
      current.length >= props.field.maxSelections
    ) {
      return;
    }
    current.push(val);
  }
  selectedTags.value = current;
  handleFieldInput();
}

const phoneDialCode = computed({
  get() {
    return (
      props.formData[`${props.field.key}_areacode`] ||
      props.field.dialCode ||
      "+65"
    );
  },
  set(val: string) {
    props.formData[`${props.field.key}_areacode`] = val;
  },
});

const phoneCountryCode = computed({
  get() {
    return (
      props.formData[`${props.field.key}_countryCode`] ||
      props.field.countryCode ||
      "sg"
    );
  },
  set(val: string) {
    props.formData[`${props.field.key}_countryCode`] = val;
  },
});

function handlePhoneChange(data: any) {
  if (data.areacode) {
    props.formData[`${props.field.key}_areacode`] = `+${data.areacode}`;
  }
  if (data.countryCode) {
    props.formData[`${props.field.key}_countryCode`] = data.countryCode;
  }
  props.formData[`${props.field.key}_full`] = data.fullNumber;
  props.formData[`${props.field.key}_valid`] = data.valid;
  props.formData[`${props.field.key}_msg`] = data.message;
  emit("clear-error", props.field.key);
}

const isLongTermChecked = ref(
  props.field.dateMode !== "range" &&
  (props.formData[props.field.key] === "9999-12-31" ||
    Boolean(props.formData[`${props.field.key}_isLongTerm`]) ||
    Boolean(props.field.defaultLongTerm)),
);

watch(
  () => [
    props.formData[props.field.key],
    props.formData[`${props.field.key}_isLongTerm`],
  ],
  ([val, isLt]) => {
    isLongTermChecked.value =
      props.field.dateMode !== "range" &&
      (val === "9999-12-31" || Boolean(isLt));
  },
);

if (
  props.field.type === "date" &&
  props.field.dateMode !== "range" &&
  props.field.enableLongTerm &&
  props.field.defaultLongTerm &&
  !props.formData[props.field.key]
) {
  props.formData[props.field.key] = "9999-12-31";
  props.formData[`${props.field.key}_isLongTerm`] = true;
}

function onLongTermChange(val: boolean | (string | number | boolean)[]) {
  const isChecked = Boolean(val);
  props.formData[`${props.field.key}_isLongTerm`] = isChecked;
  if (isChecked) {
    props.formData[props.field.key] = "9999-12-31";
  } else {
    props.formData[props.field.key] = props.field.defaultValue || "";
  }
  emit("clear-error", props.field.key);
}

function onDeclarationChange() {
  const checks = props.formData[`${props.field.key}_checks`] || {};
  const allChecked = (props.field.options || []).every((_, idx) =>
    Boolean(checks[idx]),
  );
  props.formData[`${props.field.key}_declared`] = allChecked;
  if (allChecked) {
    if (props.errors) {
      delete props.errors[`${props.field.key}_declaration`];
    }
    if (!signatureError.value) {
      emit("clear-error", props.field.key);
    }
  }
}

function isDeclarationChecked(idx: number): boolean {
  return Boolean(props.formData[`${props.field.key}_checks`]?.[idx]);
}

function toggleDeclaration(idx: number) {
  if (!props.formData[`${props.field.key}_checks`]) {
    props.formData[`${props.field.key}_checks`] = {};
  }
  const current = Boolean(props.formData[`${props.field.key}_checks`][idx]);
  props.formData[`${props.field.key}_checks`][idx] = !current;
  onDeclarationChange();
}

function toggleSignature() {
  if (!props.formData[props.field.key]) {
    props.formData[props.field.key] = "data:image/svg+xml;signed";
  }
  if (props.errors) {
    delete props.errors[`${props.field.key}_signature`];
  }
  if (!declarationError.value) {
    emit("clear-error", props.field.key);
  }
}

function clearSignature() {
  props.formData[props.field.key] = "";
}

const localizedLabel = computed(() =>
  getLocalizedFieldText(props.field, "label", previewLoc.value),
);
const localizedHelp = computed(() =>
  getLocalizedFieldText(props.field, "help", previewLoc.value),
);
const localizedEndPlaceholder = computed(() =>
  getLocalizedFieldText(props.field, "endPlaceholder", previewLoc.value),
);
const localizedLongTermText = computed(() =>
  getLocalizedFieldText(props.field, "longTermText", previewLoc.value),
);
const localizedSignPlaceholder = computed(() =>
  getLocalizedFieldText(props.field, "signPlaceholder", previewLoc.value),
);
const localizedPlaceholder = computed(() => {
  const custom = getLocalizedFieldText(
    props.field,
    "placeholder",
    previewLoc.value,
  );
  if (custom) return custom;
  if (props.field.type === "email")
    return t("prop.emailPlaceholder", previewLoc.value);
  if (props.field.type === "country")
    return t("prop.defaultCountryPlaceholder", previewLoc.value);
  if (props.field.type === "nationality")
    return t("prop.defaultNatPlaceholder", previewLoc.value);
  return "";
});

const isFieldRequired = computed(() => {
  if (props.field.type === "signature") {
    return Boolean(props.field.declarationRequired || props.field.required);
  }
  return Boolean(props.field.required);
});

const selectedTags = computed<string[]>({
  get() {
    return parseMultiValue(props.formData[props.field.key]);
  },
  set(val) {
    props.formData[props.field.key] = stringifyMultiValue(val);
    emit("clear-error", props.field.key);
  },
});

// 文件上传预览逻辑（本地模拟选择与校验，不触发真实上传）
interface PreviewUploadItem {
  id: string;
  name: string;
  url: string;
  size: number;
  ext: string;
}

const previewFileInputRef = ref<HTMLInputElement | null>(null);
const previewUploadWarn = ref("");

const uploadAllowedFormats = computed(() => {
  return props.field.acceptTypes && props.field.acceptTypes.length > 0
    ? props.field.acceptTypes
    : ["pdf", "jpg", "jpeg", "png"];
});

const uploadAcceptAttr = computed(() => {
  const map: Record<string, string> = {
    pdf: ".pdf,application/pdf",
    jpg: ".jpg,image/jpeg",
    jpeg: ".jpeg,image/jpeg",
    png: ".png,image/png",
  };
  return uploadAllowedFormats.value.map((f) => map[f] || `.${f}`).join(",");
});

const previewFormatLine = computed(() => {
  const sep = previewLoc.value.startsWith("zh") ? "、" : ", ";
  return t("upload.formatHint", previewLoc.value, {
    formats: uploadAllowedFormats.value.map((s) => s.toUpperCase()).join(sep),
  });
});

const previewLimitLine = computed(() => {
  const maxCount = Math.min(5, props.field.maxCount || 3);
  const maxSize = Math.min(10, props.field.maxSizeMB || 10);
  if (maxCount <= 1) {
    return t("upload.limitHintSingle", previewLoc.value, { maxSize });
  }
  return t("upload.limitHint", previewLoc.value, { maxCount, maxSize });
});

const previewUploadedFiles = computed<PreviewUploadItem[]>(() => {
  const val = props.formData[props.field.key];
  return Array.isArray(val) ? val : [];
});

function triggerPreviewFileSelect() {
  previewUploadWarn.value = "";
  previewFileInputRef.value?.click();
}

function handlePreviewFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = Array.from(input.files || []);
  input.value = "";
  if (!files.length) return;

  const maxCount = Math.min(5, props.field.maxCount || 3);
  const maxSizeMB = Math.min(10, props.field.maxSizeMB || 10);
  const current = [...previewUploadedFiles.value];

  for (const file of files) {
    if (current.length >= maxCount) {
      previewUploadWarn.value = t("upload.exceedCount", previewLoc.value, {
        maxCount,
      });
      break;
    }
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!uploadAllowedFormats.value.includes(ext as any)) {
      previewUploadWarn.value = t("upload.invalidType", previewLoc.value, {
        formats: uploadAllowedFormats.value
          .map((s) => s.toUpperCase())
          .join(" / "),
      });
      continue;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      previewUploadWarn.value = t("upload.exceedSize", previewLoc.value, {
        maxSize: maxSizeMB,
      });
      continue;
    }
    current.push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      url: URL.createObjectURL(file),
      size: file.size,
      ext,
    });
  }

  props.formData[props.field.key] = current;
  if (current.length > 0) {
    emit("clear-error", props.field.key);
  }
}

function removePreviewFile(id: string) {
  const next = previewUploadedFiles.value.filter((f) => f.id !== id);
  props.formData[props.field.key] = next;
  previewUploadWarn.value = "";
}

const previewLightboxVisible = ref(false);
const previewLightboxUrl = ref("");

function openPreviewUploadedFile(item: PreviewUploadItem) {
  if (!item.url) return;
  if (["jpg", "jpeg", "png"].includes(item.ext)) {
    previewLightboxUrl.value = item.url;
    previewLightboxVisible.value = true;
  } else {
    window.open(item.url, "_blank");
  }
}

function formatPreviewFileSize(bytes: number): string {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getAgreementCheckedValues(): string[] {
  const val = props.formData[props.field.key];
  if (Array.isArray(val)) return val.map(String);
  return parseMultiValue(val);
}

function isAgreementChecked(optVal: string): boolean {
  return getAgreementCheckedValues().includes(optVal);
}

function toggleAgreementOption(optVal: string) {
  const current = new Set(getAgreementCheckedValues());
  if (current.has(optVal)) {
    current.delete(optVal);
  } else {
    current.add(optVal);
  }
  const next = Array.from(current);
  props.formData[props.field.key] = next;
  const total = (props.field.options || []).length;
  if (!props.field.required || (total > 0 && next.length >= total)) {
    emit("clear-error", props.field.key);
  }
}
</script>
