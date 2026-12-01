<template>
  <a-config-provider :locale="currentArcoLocale">
    <div class="relative flex h-full w-full flex-col overflow-hidden">
      <AppHeader
        @open-preview="openPreview('preview')"
        @open-deploy="handleOpenPublish"
      />

      <div class="app-main relative flex min-h-0 flex-1 overflow-hidden">
        <MaterialSidebar
          @open-template-gallery="handleOpenTemplateModal"
          @open-create-canvas="handleOpenCreateCanvas"
          @open-create-form="handleOpenCreateCanvas"
        />

        <InfiniteCanvas
          @open-template-gallery="handleOpenTemplateModal"
          @open-create-canvas="handleOpenCreateCanvas"
        />

        <PropertyPanel />
      </div>

      <CreateFormModal
        v-model:visible="createCanvasModalVisible"
        :is-initial="openedFromWizard"
        @created="handleFormCreated"
        @cancel="handleCreateCanvasCancel"
        @close="handleCreateCanvasClose"
      />

      <WelcomeWizardModal
        v-model:visible="welcomeWizardVisible"
        :mandatory="isInitialWizardMandatory"
        @open-blank="handleWizardOpenBlank"
        @selected-template="handleTemplateSelected"
        @close="handleWelcomeWizardClosed"
      />

      <PreviewModal
        :visible="previewModalVisible"
        :schema="currentPreviewSchema"
        :mode="previewMode"
        @close="previewModalVisible = false"
        @open-publish="handleOpenPublish"
      />

      <PublishModal
        v-model:visible="publishModalVisible"
        @close="publishModalVisible = false"
      />
    </div>
  </a-config-provider>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  store,
  isRisk,
  buildSchema,
  loadSchema,
  syncUrlParams,
  generateFormId,
  establishBaseline,
  openTranslationWorkspace
} from '@/core/store';
import { currentArcoLocale, t } from '@/core/i18n';
import { FormAPI, UserAPI } from '@/core/api';
import {
  kycCustomerTemplate,
  kycIndividualTemplate,
  kycEntityTemplate,
  riskCustomerTemplate,
  riskIndividualTemplate,
  riskEntityTemplate,
  blankTemplate,
  createBlankTemplate,
  createRiskAssessmentTemplate
} from '@/templates/recommend';
import type { FormSchema } from '@/types/schema';
import { checkAutoStartTour } from '@/utils/useAppTour';

import AppHeader from '@/components/header/AppHeader.vue';
import MaterialSidebar from '@/components/sidebar/MaterialSidebar.vue';
import InfiniteCanvas from '@/components/canvas/InfiniteCanvas.vue';
import PropertyPanel from '@/components/properties/PropertyPanel.vue';
import CreateFormModal from '@/components/sidebar/CreateFormModal.vue';
import WelcomeWizardModal from '@/components/common/WelcomeWizardModal.vue';
import PreviewModal from '@/components/preview/PreviewModal.vue';
import PublishModal from '@/components/preview/PublishModal.vue';

const router = useRouter();
const createCanvasModalVisible = ref(false);
const welcomeWizardVisible = ref(false);
const isInitialWizardMandatory = ref(false);
const previewModalVisible = ref(false);
const publishModalVisible = ref(false);
const previewMode = ref<'preview' | 'deploy'>('preview');
const openedFromWizard = ref(false);

function handleOpenPublish() {
  publishModalVisible.value = true;
}

function handleOpenCreateCanvas() {
  openedFromWizard.value = store.pages.length === 0;
  createCanvasModalVisible.value = true;
}

function handleOpenTemplateModal() {
  isInitialWizardMandatory.value = false;
  welcomeWizardVisible.value = true;
}

function handleWizardOpenBlank() {
  openedFromWizard.value = true;
  welcomeWizardVisible.value = false;
  createCanvasModalVisible.value = true;
}

function handleTemplateSelected(_tplKey: string) {
  welcomeWizardVisible.value = false;
  openedFromWizard.value = false;
  store.sidebarTab = 'components';
  setTimeout(() => {
    checkAutoStartTour();
  }, 400);
}

function handleFormCreated() {
  createCanvasModalVisible.value = false;
  openedFromWizard.value = false;
  store.sidebarTab = 'components';
  setTimeout(() => {
    checkAutoStartTour();
  }, 400);
}

function handleCreateCanvasCancel() {
  createCanvasModalVisible.value = false;
  if (openedFromWizard.value || store.pages.length === 0) {
    welcomeWizardVisible.value = true;
  }
}

function handleCreateCanvasClose() {
  createCanvasModalVisible.value = false;
  if (store.pages.length === 0) {
    welcomeWizardVisible.value = true;
  }
}

function handleWelcomeWizardClosed() {
  welcomeWizardVisible.value = false;
  store.sidebarTab = 'components';
  if (openedFromWizard.value || createCanvasModalVisible.value) {
    return;
  }
  if (store.pages.length === 0) {
    const fallbackType = store.lockedProfileType || store.preferredProfileType || 'customer';
    if (isRisk.value) {
      const riskSchema = createRiskAssessmentTemplate(fallbackType, '', '', '', '');
      loadSchema(riskSchema);
    } else {
      const blankSchema = createBlankTemplate(fallbackType, '', '', '');
      loadSchema(blankSchema);
    }
    const newFormId = generateFormId(fallbackType, 'diy');
    store.meta.formId = newFormId;
    store.meta.serialNo = newFormId;
    establishBaseline();
    store.lastSavedTime = '';
  }
}
const currentPreviewSchema = ref<FormSchema>({
  schemaVersion: '1.0.0',
  meta: { i18n: {} },
  pages: []
});

function openPreview(mode: 'preview' | 'deploy') {
  currentPreviewSchema.value = buildSchema();
  previewMode.value = mode;
  previewModalVisible.value = true;
}

watch(
  () => store.currentLocale,
  loc => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-locale', loc);
    }
  },
  { immediate: true }
);

onMounted(async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const rawId = (urlParams.get('id') || '').toLowerCase().trim();
  const isCopyMode = urlParams.get('copy') === '1' || urlParams.get('copy') === 'true';
  const tplParam = (urlParams.get('tpl') || '').toLowerCase().trim();
  const rawType = (urlParams.get('type') || '').toLowerCase().trim();
  const rawFormType = (urlParams.get('formType') || '').toLowerCase().trim();
  const typeParam = (urlParams.get('profileType') || (rawType !== 'risk' ? rawType : '')).toLowerCase().trim();
  const isRiskRoute =
    window.location.pathname.includes('/risk') ||
    urlParams.get('mode') === 'risk' ||
    rawFormType === 'risk' ||
    rawType === 'risk';
  store.editorMode = isRiskRoute ? 'risk' : 'standard';

  if (rawId) {
    store.isCanvasLoading = true;
  }
  let loadingTimer: ReturnType<typeof setTimeout> | null = !rawId
    ? setTimeout(() => {
        store.isCanvasLoading = true;
      }, 150)
    : null;

  const lang = urlParams.get('lang');
  if (lang === 'en' || lang === 'zh') {
    store.currentLocale = lang;
  }

  const nickname = urlParams.get('nickname');
  const company = urlParams.get('company');
  if (nickname) store.user.nickname = nickname;
  if (company) store.org.companyName = company;

  if (!store.user.isLoggedIn) {
    UserAPI.getCurrentUser().then(res => {
      if (res.success && res.data && res.data.uid > 0) {
        store.user.isLoggedIn = true;
        store.user.uid = res.data.uid;
        if (res.data.nickname) store.user.nickname = res.data.nickname;
        if (res.data.companyName) store.org.companyName = res.data.companyName;
        if (res.data.brandLogo) store.org.brandLogo = res.data.brandLogo;
        if (res.data.brandIcon) store.org.brandIcon = res.data.brandIcon;
        if (res.data.avatar) store.user.avatar = res.data.avatar;
        const cachedLang = typeof localStorage !== 'undefined' ? localStorage.getItem('builder_current_locale') : null;
        if (res.data.language && !lang && !cachedLang) store.currentLocale = res.data.language;
      }
    }).catch(() => {});
  }

  window.addEventListener('message', handleWindowMessage);

  const parsedType =
    typeParam === 'individual'
      ? 'individual'
      : typeParam === 'entity'
        ? 'entity'
        : (typeParam === 'customer' || typeParam === 'client')
          ? 'customer'
          : null;

  // 新建表单不硬锁类型，仅作为默认预选倾向；编辑已有持久化模板时在载入后锁定其原归属类型
  // 带 type 参数新建（如从「设置模板」弹窗进入）时锁定该适用对象：向导/模板库/空白新建都只提供该对象的内容；
  // 不带 type（如从列表新建）则可在欢迎页自由选择，选定后确定适用对象
  store.lockedProfileType = rawId ? null : parsedType;
  store.preferredProfileType = parsedType || (rawId ? null : 'customer');

  let targetTemplate: FormSchema = blankTemplate;
  let targetTemplateKey = 'blank';

  const resetToBlankState = () => {
    // 首次进入欢迎弹窗前，彻底清空画布（pages: []），防止背景残留 KYC 「基本资料」模板
    loadSchema({
      schemaVersion: '1.0.0',
      meta: {
        i18n: {},
        profileType: store.lockedProfileType || store.preferredProfileType || 'customer',
        formType: isRisk.value ? 'risk' : 'kyc',
        baseLocale: 'en',
        enabledLocales: ['en'],
        source: 'diy'
      },
      pages: []
    }, { duration: 0 });
    store.selectedType = null;
    store.selectedId = null;
    store.meta.formId = '';
    store.meta.serialNo = '';
    syncUrlParams('');
    store.activeTemplateKey = 'blank';
    isInitialWizardMandatory.value = false;
    welcomeWizardVisible.value = true;
  };

  let notFound = false;

  try {
    if (rawId) {
      const res = await FormAPI.getTemplate(rawId);
      if (res.success && res.data?.logoConfig) {
        if (res.data.logoConfig.title && !store.org.companyName) {
          store.org.companyName = res.data.logoConfig.title;
        }
        if (res.data.logoConfig.logo && !store.org.brandLogo) {
          store.org.brandLogo = res.data.logoConfig.logo;
        }
        if (res.data.logoConfig.icon && !store.org.brandIcon) {
          store.org.brandIcon = res.data.logoConfig.icon;
        }
      }
      if (res.success && res.data?.schema?.pages && res.data.schema.pages.length > 0) {
        targetTemplate = res.data.schema;
        targetTemplateKey = 'saved';
      } else if (rawId.startsWith('preset-cdd-')) {
        if (rawId.includes('individual')) {
          targetTemplate = kycIndividualTemplate;
          targetTemplateKey = 'kyc-individual';
        } else if (rawId.includes('entity')) {
          targetTemplate = kycEntityTemplate;
          targetTemplateKey = 'kyc-entity';
        } else {
          targetTemplate = kycCustomerTemplate;
          targetTemplateKey = 'kyc-customer';
        }
      } else {
        notFound = true;
      }
    } else if (isRisk.value) {
      if (tplParam === 'risk-customer') {
        targetTemplate = riskCustomerTemplate;
        targetTemplateKey = 'risk-customer';
      } else if (tplParam === 'risk-individual') {
        targetTemplate = riskIndividualTemplate;
        targetTemplateKey = 'risk-individual';
      } else if (tplParam === 'risk-entity') {
        targetTemplate = riskEntityTemplate;
        targetTemplateKey = 'risk-entity';
      } else {
        resetToBlankState();
        targetTemplateKey = 'blank';
      }
    } else if (tplParam === 'kyc-customer' || tplParam === 'kyc-client') {
      targetTemplate = kycCustomerTemplate;
      targetTemplateKey = 'kyc-customer';
    } else if (tplParam === 'kyc-individual') {
      targetTemplate = kycIndividualTemplate;
      targetTemplateKey = 'kyc-individual';
    } else if (tplParam === 'kyc-entity') {
      targetTemplate = kycEntityTemplate;
      targetTemplateKey = 'kyc-entity';
    } else {
      resetToBlankState();
      targetTemplateKey = 'blank';
    }
  } catch {
    if (rawId && !rawId.startsWith('preset-cdd-')) {
      notFound = true;
    } else {
      resetToBlankState();
    }
  } finally {
    if (loadingTimer) {
      clearTimeout(loadingTimer);
      loadingTimer = null;
    }
    store.isCanvasLoading = false;
  }

  if (notFound) {
    if (typeof (window as any).__dismissAppLoader === 'function') {
      (window as any).__dismissAppLoader();
    }
    const notFoundPath = '/404';
    const isSubpath = typeof window !== 'undefined' && window.location.pathname.includes('/form-builder');
    router.replace({
      path: notFoundPath,
      query: {
        reason: 'form',
        id: rawId,
        lang: store.currentLocale,
        ...(isRisk.value ? { mode: 'risk' } : {}),
        ...(isSubpath ? { sub: '1' } : {}),
        ...(typeParam ? { profileType: typeParam } : {})
      }
    });
    return;
  }

  if (rawId || tplParam) {
    loadSchema(targetTemplate, { duration: 0 });
    if (isCopyMode) {
      const newCopiedId = generateFormId(store.meta.profileType || 'customer', store.meta.source || 'diy');
      store.meta.formId = newCopiedId;
      store.meta.serialNo = newCopiedId;
      const copySuffix: Record<string, string> = { zh: '_副本', en: '_Copy' };
      for (const [loc, suffix] of Object.entries(copySuffix)) {
        const title = store.meta.i18n[loc]?.title;
        if (title && !title.endsWith(suffix)) {
          store.meta.i18n[loc] = { ...store.meta.i18n[loc], title: `${title}${suffix}` };
        }
      }
      store.meta.title = store.meta.i18n[store.currentLocale]?.title || store.meta.i18n.en?.title || store.meta.i18n.zh?.title || store.meta.title;
      let saveRes = await FormAPI.saveTemplate(buildSchema());
      if (!saveRes.success && saveRes.code == 409) {
        const suffix = newCopiedId.split('_').pop() || String(Date.now()).slice(-4);
        for (const loc of ['zh', 'en']) {
          const title = store.meta.i18n[loc]?.title;
          if (title) store.meta.i18n[loc] = { ...store.meta.i18n[loc], title: `${title}_${suffix}` };
        }
        store.meta.title = store.meta.i18n[store.currentLocale]?.title || store.meta.i18n.en?.title || store.meta.i18n.zh?.title || store.meta.title;
        saveRes = await FormAPI.saveTemplate(buildSchema());
      }
      if (saveRes.success) {
        const savedId = saveRes.data?.id || newCopiedId;
        store.meta.formId = savedId;
        store.meta.serialNo = savedId;
        syncUrlParams(savedId);
        establishBaseline();
        const now = new Date();
        store.lastSavedTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      } else {
        syncUrlParams('');
        store.lastSavedHash = '';
        store.isDirty = true;
        store.lastSavedTime = '';
      }
    } else if (targetTemplateKey === 'saved') {
      const effectiveId = rawId;
      store.meta.formId = effectiveId;
      store.meta.serialNo = effectiveId;
      const loadedProfile = store.meta.profileType || parsedType || 'customer';
      store.lockedProfileType = (loadedProfile === 'client' || loadedProfile === 'customer') ? 'customer' : loadedProfile;
      store.preferredProfileType = store.lockedProfileType;
      syncUrlParams(effectiveId);
    } else {
      const newFormId = generateFormId(store.meta.profileType || 'customer', store.meta.source || 'template');
      store.meta.formId = newFormId;
      store.meta.serialNo = newFormId;
      syncUrlParams('');
      establishBaseline();
      store.lastSavedTime = '';
    }
    store.activeTemplateKey = targetTemplateKey;
  }

  if (rawId || tplParam) {
    checkAutoStartTour();
  }

  const modeParam = urlParams.get('mode');
  const targetParam = urlParams.get('target');
  const pageParam = urlParams.get('page');

  if (modeParam === 'translation') {
    openTranslationWorkspace(targetParam || undefined);
    if (pageParam) {
      const targetPage = store.pages.find(p => p.id === pageParam && p.pageType !== 'system_profile');
      if (targetPage) {
        store.activePageId = targetPage.id;
      }
    }
  }

  setTimeout(() => {
    if (typeof (window as any).__dismissAppLoader === 'function') {
      (window as any).__dismissAppLoader();
    }
  }, 220);

  window.addEventListener('beforeunload', handleBeforeUnload);
});

function handleWindowMessage(event: MessageEvent) {
  try {
    const data = event.data;
    if (!data) return;
    if (data.type === 'ALGO_USER_INIT' || data.type === 'SYNC_USER_INFO') {
      const payload = data.data || data;
      if (payload.token) store.user.token = payload.token;
      if (payload.nickname) store.user.nickname = payload.nickname;
      if (payload.email) store.user.email = payload.email;
      if (payload.org_id || payload.sc_org_id) store.org.orgId = payload.org_id || payload.sc_org_id;
      if (payload.company_name || payload.company) store.org.companyName = payload.company_name || payload.company;
      if (payload.brand_logo || payload.brandLogo) store.org.brandLogo = payload.brand_logo || payload.brandLogo;
      if (payload.brand_icon || payload.brandIcon) store.org.brandIcon = payload.brand_icon || payload.brandIcon;
      if (payload.language || payload.lang) {
        const l = String(payload.language || payload.lang).toLowerCase();
        store.currentLocale = l.startsWith('en') ? 'en' : 'zh';
      }
    }
  } catch (_) {}
}

function handleBeforeUnload(e: BeforeUnloadEvent) {
  if (store.isDirty) {
    e.preventDefault();
    e.returnValue = t('common.leaveConfirm');
  }
}

onUnmounted(() => {
  window.removeEventListener('message', handleWindowMessage);
  window.removeEventListener('beforeunload', handleBeforeUnload);
});
</script>
