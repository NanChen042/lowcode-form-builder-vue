<template>
  <aside
    id="tour-material-sidebar"
    class="relative flex h-full shrink-0 flex-row border-r border-slate-200 bg-[#FAFAFA] font-sans text-slate-900 overflow-hidden select-none"
    :class="{
      'transition-all duration-300 ease-in-out': !isResizing,
      '!w-0 !opacity-0 border-none pointer-events-none': !store.leftSidebarVisible
    }"
    :style="{
      width: store.leftSidebarVisible ? `${store.leftSidebarWidth}px` : '0px'
    }"
  >
    <div
      class="flex h-full min-h-0 flex-row shrink-0"
      :style="{ width: `${store.leftSidebarWidth}px` }"
    >
      <div class="flex flex-col items-center justify-between w-[64px] h-full shrink-0 border-r border-slate-200/90 bg-[#F8FAFC] py-3.5 z-20">
        <div id="tour-activity-bar" class="flex flex-col items-center gap-2 w-full px-1">
          <button
              type="button"
              class="figma-activity-btn"
              :class="{ active: activeTab === 'templates' }"
              @click="switchToBuilderTab('templates')"
            >
              <LayoutTemplate class="h-4 w-4 shrink-0" />
              <span
                class="w-full text-center truncate px-0.5 leading-tight mt-0.5"
                :class="store.currentLocale === 'en' ? 'text-[9.5px] tracking-tight' : 'text-[10px]'"
              >
                {{ t('sidebar.templates') }}
              </span>
            </button>

            <button
              type="button"
              class="figma-activity-btn"
              :class="{ active: activeTab === 'components' }"
              @click="switchToBuilderTab('components')"
            >
              <Component class="h-4 w-4 shrink-0" />
              <span
                class="w-full text-center truncate px-0.5 leading-tight mt-0.5"
                :class="store.currentLocale === 'en' ? 'text-[9.5px] tracking-tight' : 'text-[10px]'"
              >
                {{ t('sidebar.components') }}
              </span>
            </button>

            <button
              type="button"
              class="figma-activity-btn relative"
              :class="{ active: activeTab === 'pages' }"
              @click="switchToBuilderTab('pages')"
            >
              <Files class="h-4 w-4 shrink-0" />
              <span
                class="w-full text-center truncate px-0.5 leading-tight mt-0.5"
                :class="store.currentLocale === 'en' ? 'text-[9.5px] tracking-tight' : 'text-[10px]'"
              >
                {{ isRisk ? t('risk.groupTab') : t('sidebar.pages') }}
              </span>
              <span v-if="isRisk ? (store.pages[0]?.groups?.length || 0) > 0 : store.pages.length > 0" class="figma-page-count-badge">
                {{ isRisk ? (store.pages[0]?.groups?.length || 0) : store.pages.length }}
              </span>
            </button>

            <button
              type="button"
              class="figma-activity-btn relative"
              :class="{ active: activeTab === 'languages' || store.workspaceMode === 'translation' }"
              @click="openTranslationWorkspace()"
            >
              <Languages class="h-4 w-4 shrink-0" />
              <span
                class="w-full text-center truncate px-0.5 leading-tight mt-0.5"
                :class="store.currentLocale === 'en' ? 'text-[9.5px] tracking-tight' : 'text-[10px]'"
              >
                {{ t('trans.multilingual') }}
              </span>
              <span v-if="targetLocales.length > 0" class="figma-page-count-badge">
                {{ targetLocales.length }}
              </span>
            </button>
          </div>

        <div class="flex flex-col items-center gap-1 w-full px-1">
          <a-tooltip :content="t('header.tour')" position="right">
            <button
              id="tour-guide-btn"
              type="button"
              class="figma-activity-btn is-icon-only text-slate-400 hover:text-slate-700 cursor-pointer"
              :title="t('header.tour')"
              @click="handleTriggerTour"
            >
              <HelpCircle class="h-4 w-4" />
            </button>
          </a-tooltip>

          <a-dropdown trigger="click" position="tr" :popup-max-height="false" v-model:popup-visible="isSettingsDropdownOpen">
            <a-tooltip :content="t('app.settings')" position="right">
              <button
                type="button"
                class="figma-activity-btn is-icon-only text-slate-400 hover:text-slate-700 cursor-pointer"
                :title="t('app.settings')"
              >
                <Settings class="h-4 w-4" />
              </button>
            </a-tooltip>
            <template #content>
              <div class="p-2 space-y-2 min-w-[170px]">
                <div class="text-[12px] font-medium text-slate-400 px-1">{{ t('app.settings') }}</div>
                <div class="flex items-center justify-between px-1 py-1 hover:bg-slate-50 rounded">
                  <span class="text-[13px] text-slate-700">{{ t('app.leftSidebar') }}</span>
                  <a-switch v-model="store.leftSidebarVisible" size="small" />
                </div>
                <div class="flex items-center justify-between px-1 py-1 hover:bg-slate-50 rounded">
                  <span class="text-[13px] text-slate-700">{{ t('app.rightSidebar') }}</span>
                  <a-switch v-model="store.rightSidebarVisible" size="small" />
                </div>
              </div>
            </template>
          </a-dropdown>

          <a-tooltip :content="t('sidebar.tooltipCollapse')" position="right">
            <button
              type="button"
              class="figma-activity-btn is-icon-only text-slate-400 hover:text-slate-700 cursor-pointer"
              @click="store.leftSidebarVisible = false"
            >
              <PanelLeft class="h-4 w-4" />
            </button>
          </a-tooltip>
        </div>
      </div>

      <div id="tour-material-drawer" class="flex h-full min-h-0 flex-col flex-1 shrink-0 bg-[#FAFAFA] overflow-hidden">
        <header class="flex-none border-b border-slate-200/90 bg-[#FAFAFA] px-3.5 pb-2.5 pt-3">
          <div class="flex items-start justify-between mb-2">
            <div class="flex flex-col min-w-0 pr-2">
              <h2 class="text-[13px] font-bold tracking-tight text-slate-800 leading-tight truncate">
                {{ drawerTitle }}
              </h2>
              <span v-if="drawerSubtitle" class="text-[11px] text-slate-400 font-normal leading-tight mt-0.5 truncate">
                {{ drawerSubtitle }}
              </span>
            </div>

            <div class="flex items-center gap-1 shrink-0 pt-0.5">
              <a-tooltip v-if="activeTab !== 'pages' && activeTab !== 'languages'" :content="t('sidebar.searchTooltip')" position="bottom">
                <button
                  type="button"
                  class="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
                  :class="{ 'text-[#1677ff] bg-blue-50': searchOpen }"
                  @click="toggleSearch"
                >
                  <Search class="h-3.5 w-3.5" />
                </button>
              </a-tooltip>

              <a-tooltip :content="t('sidebar.collapseBtn')" position="bottom">
                <button
                  type="button"
                  class="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
                  @click="store.leftSidebarVisible = false"
                >
                  <PanelLeft class="h-3.5 w-3.5" />
                </button>
              </a-tooltip>
            </div>
          </div>

          <div v-if="searchOpen || activeTab === 'templates'" class="mt-1.5">
            <a-input
              ref="searchInputRef"
              v-model="searchQuery"
              class="figma-search-input"
              :placeholder="activeTab === 'templates' ? t('sidebar.searchTemplates') : t('sidebar.searchPlaceholder')"
              allow-clear
              size="small"
              @keydown.esc="handleSearchEsc"
            >
              <template #prefix>
                <Search class="h-3.5 w-3.5 text-slate-400" />
              </template>
              <template #suffix>
                <span v-if="!searchQuery && activeTab === 'components'" class="text-[10px] text-slate-400 font-mono">
                  {{ isMac ? '⌘K' : 'Ctrl+K' }}
                </span>
              </template>
            </a-input>
          </div>
        </header>

        <main class="custom-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3">
          <div id="tour-template-panel" v-show="activeTab === 'templates'" class="flex flex-col">
            <button
              type="button"
              class="w-full flex items-center justify-between py-2.5 px-3 rounded-lg border border-slate-200/90 hover:border-[#1677ff] bg-white hover:bg-blue-50/30 text-slate-700 hover:text-[#1677ff] transition-all duration-150 cursor-pointer group shadow-2xs hover:shadow-xs"
              @click="$emit('open-create-canvas')"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="flex items-center justify-center w-7 h-7 rounded-md bg-blue-50 group-hover:bg-[#1677ff] text-[#1677ff] group-hover:text-white transition-colors shrink-0">
                  <Plus class="w-4 h-4 stroke-[2.2]" />
                </div>
                <div class="flex flex-col text-left min-w-0">
                  <span class="text-[12.5px] font-semibold text-slate-800 group-hover:text-[#1677ff] leading-tight">
                    {{ t('sidebar.createBlank') }}
                  </span>
                  <span class="text-[10.5px] text-slate-400 leading-tight mt-0.5 truncate">
                    {{ t('sidebar.createBlankDesc') }}
                  </span>
                </div>
              </div>
              <ArrowRight class="w-3.5 h-3.5 text-slate-300 group-hover:text-[#1677ff] group-hover:translate-x-0.5 transition-all shrink-0 ml-1.5" />
            </button>

            <div class="mt-3.5 mb-2 flex items-center justify-between px-0.5 text-[11px] font-medium text-slate-400 select-none">
              <span>{{ t('sidebar.presetScenarios') }}</span>
              <span class="font-mono text-[10.5px] text-slate-500 bg-slate-100/90 px-1.5 py-0.5 rounded-full">
                {{ filteredTemplates.length }}
              </span>
            </div>

            <div class="flex flex-col gap-3 pb-3">
              <div
                v-for="tpl in filteredTemplates"
                :key="tpl.key"
                class="group flex flex-col rounded-lg border border-slate-200/90 bg-white hover:border-[#1677ff] hover:shadow-xs transition-all duration-150 cursor-pointer select-none overflow-hidden"
                @click="handleSelectTemplate(tpl.key)"
              >
                <div
                  class="h-[88px] w-full border-b border-slate-100 flex items-center justify-center relative overflow-hidden select-none bg-slate-50"
                  :class="tpl.bannerBgClass"
                >
                  <img
                    :src="tpl.image"
                    :alt="getFieldText(tpl, 'title', store.currentLocale)"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 select-none pointer-events-none"
                    loading="lazy"
                  />
                  <a-tag
                    size="small"
                    :color="tpl.tagColor"
                    class="absolute top-2 right-2 text-[10px] px-1.5 h-4.5 leading-none rounded shadow-2xs font-medium"
                  >
                    {{ getFieldText(tpl, 'tag', store.currentLocale) }}
                  </a-tag>
                </div>

                <div class="p-3 flex flex-col flex-1 justify-between">
                  <div>
                    <div class="mb-1 text-[13px] font-bold text-slate-800 group-hover:text-[#1677ff] transition-colors truncate">
                      {{ getFieldText(tpl, 'title', store.currentLocale) }}
                    </div>

                    <p class="text-[11.5px] text-slate-500 leading-[18px] m-0 mb-2 line-clamp-2 min-h-[36px]">
                      {{ getFieldText(tpl, 'desc', store.currentLocale) }}
                    </p>
                  </div>

                  <div class="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
                    <div class="flex items-center gap-1.5 text-slate-400 font-medium">
                      <FileText class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{{ getFieldText(tpl, 'stats', store.currentLocale) }}</span>
                    </div>
                    <div class="flex items-center gap-0.5 text-[#1677ff] font-medium opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-150">
                      <span class="text-[11px]">{{ t('sidebar.useTemplate') }}</span>
                      <ArrowRight class="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              v-if="filteredTemplates.length === 0"
              class="rounded-lg border border-dashed border-slate-200 bg-white/70 px-4 py-6 text-center text-[12px] leading-5 text-slate-400"
            >
              {{ t('sidebar.searchEmpty') }}
            </div>
          </div>

          <div id="tour-component-panel" v-show="activeTab === 'components'" class="space-y-4">
            <section v-if="filteredBasicComponents.length > 0">
              <h3 class="mb-2 pl-0.5 text-[11px] font-semibold tracking-wide text-slate-500">
                {{ isRisk ? t('risk.catComponents') : t('sidebar.catBasic') }}
              </h3>
              <div id="components-basic" ref="basicGroupRef" class="sidebar-drag-group grid gap-2" :class="isRisk ? 'grid-cols-1' : 'grid-cols-2'">
                <div
                  v-for="item in filteredBasicComponents"
                  :key="item.type + '_' + store.currentLocale"
                  :id="isRisk ? 'tour-risk-component-item' : undefined"
                  class="component-item select-none group flex cursor-pointer items-center rounded-lg border border-slate-200/90 shadow-2xs bg-white px-2.5 py-1.5 transition-all hover:border-[#1677ff]/60 hover:bg-blue-50/40 hover:shadow-sm active:bg-blue-50/70 active:border-[#1677ff]"
                  :class="isRisk ? '!items-start !p-2.5' : 'h-[34px]'"
                  :data-type="item.type"
                  :title="isRisk ? t('risk.cmpQuestion') : getFieldText(item, 'label', store.currentLocale)"
                  @click="handleComponentClick(item.type)"
                >
                  <div v-if="isRisk" class="sidebar-btn-view flex w-full flex-col gap-2 overflow-hidden text-left">
                    <!-- 标题栏：左侧图标与题目类型，右侧轻量拖拽手柄 -->
                    <div class="flex items-center justify-between gap-1.5 w-full">
                      <div class="flex items-center gap-2 min-w-0 flex-1">
                        <div class="flex h-5 w-5 items-center justify-center rounded bg-blue-50 text-[#1677ff] shrink-0 border border-blue-100/60">
                          <ListOrdered class="h-3.5 w-3.5" />
                        </div>
                        <span class="truncate text-[12.5px] font-semibold text-slate-800 transition-colors group-hover:text-[#1677ff]">
                          {{ t('risk.cmpQuestion') }}
                        </span>
                      </div>
                      <div
                        class="flex h-5 w-5 items-center justify-center rounded text-slate-300 group-hover:text-slate-500 group-hover:bg-slate-100/80 transition-colors shrink-0"
                        :title="t('risk.dragToAddTip')"
                      >
                        <GripVertical class="h-3.5 w-3.5" />
                      </div>
                    </div>

                    <!-- 简短说明 -->
                    <p class="text-[11px] text-slate-500 leading-relaxed m-0 break-words">
                      {{ t('risk.cmpQuestionCardDesc') }}
                    </p>

                    <!-- 特性标签栏：选项微缩药丸 + 计分规则 -->
                    <div class="flex items-center justify-between gap-1 w-full pt-1.5 border-t border-slate-100/90">
                      <div class="flex items-center gap-1 min-w-0">
                        <span class="text-slate-400 text-[10px] shrink-0 select-none">
                          {{ t('risk.cmpOptLabel') }}
                        </span>
                        <div class="flex items-center gap-1 shrink-0">
                          <span class="inline-flex items-center rounded-full bg-slate-100 border border-slate-200/80 px-1.5 py-0.2 text-[9.5px] font-medium text-slate-600 leading-tight">
                            Yes
                          </span>
                          <span class="inline-flex items-center rounded-full bg-slate-100 border border-slate-200/80 px-1.5 py-0.2 text-[9.5px] font-medium text-slate-600 leading-tight">
                            No
                          </span>
                          <span class="inline-flex items-center rounded-full bg-slate-100 border border-slate-200/80 px-1.5 py-0.2 text-[9.5px] font-medium text-slate-600 leading-tight">
                            NA
                          </span>
                        </div>
                      </div>
                      <span class="inline-flex items-center shrink-0 rounded bg-blue-50 border border-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-[#1677ff] leading-none">
                        {{ t('risk.cmpScoringRule') }}
                      </span>
                    </div>
                  </div>
                  <div v-else class="sidebar-btn-view flex w-full items-center gap-2 overflow-hidden">
                    <component :is="getIcon(item.icon)" class="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#1677ff] shrink-0" />
                    <span
                      class="truncate font-medium text-slate-700 transition-colors group-hover:text-[#1677ff]"
                      :class="store.currentLocale === 'en' ? 'text-[11px] tracking-tight' : 'text-[11.5px]'"
                    >
                      {{ getFieldText(item, 'label', store.currentLocale) }}
                    </span>
                  </div>
                  <div class="canvas-ghost-skeleton pointer-events-none hidden w-full select-none text-left">
                    <component :is="getGhostComponent(item.type)" :element="getGhostElement(item.type)" />
                  </div>
                </div>
              </div>
            </section>

            <section v-if="filteredBusinessComponents.length > 0">
              <h3 class="mb-2 pl-0.5 text-[11px] font-semibold tracking-wide text-slate-500">
                {{ t('sidebar.catBusiness') }}
              </h3>
              <div id="components-business" ref="businessGroupRef" class="sidebar-drag-group grid grid-cols-2 gap-2">
                <div
                  v-for="item in filteredBusinessComponents"
                  :key="item.type + '_' + store.currentLocale"
                  class="component-item select-none group flex cursor-pointer items-center rounded-lg border border-slate-200/90 shadow-2xs bg-white px-2 py-1.5 h-[34px] transition-all hover:border-[#1677ff]/60 hover:bg-blue-50/40 hover:shadow-sm active:bg-blue-50/70 active:border-[#1677ff]"
                  :data-type="item.type"
                  :title="getFieldText(item, 'label', store.currentLocale)"
                  @click="handleComponentClick(item.type)"
                >
                  <div class="sidebar-btn-view flex w-full items-center gap-1.5 overflow-hidden">
                    <component :is="getIcon(item.icon)" class="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#1677ff] shrink-0" />
                    <span
                      class="truncate font-medium text-slate-700 transition-colors group-hover:text-[#1677ff]"
                      :class="store.currentLocale === 'en' ? 'text-[11px] tracking-tight' : 'text-[11.5px]'"
                    >
                      {{ getFieldText(item, 'label', store.currentLocale) }}
                    </span>
                  </div>
                  <div class="canvas-ghost-skeleton pointer-events-none hidden w-full select-none text-left">
                    <component :is="getGhostComponent(item.type)" :element="getGhostElement(item.type)" />
                  </div>
                </div>
              </div>
            </section>

            <div v-if="noSearchResult" class="rounded-lg border border-dashed border-slate-200 bg-white/70 px-4 py-6 text-center text-[12px] leading-5 text-slate-400">
              {{ t('sidebar.searchEmpty') }}
            </div>
          </div>

          <div id="tour-risk-groups" v-show="activeTab === 'pages' && isRisk" class="space-y-2">
            <div v-if="store.pages[0]?.groups" ref="sidebarRiskGroupsRef" class="space-y-2">
              <div
                v-for="(grp, gIdx) in store.pages[0].groups"
                :key="grp.id"
                class="sidebar-risk-group-item group relative flex items-start justify-between p-2 rounded-md border cursor-pointer transition-all duration-150"
                :class="[
                  store.selectedType === 'group' && store.selectedId === grp.id
                    ? 'border-[#1677ff] bg-blue-50/50 shadow-xs ring-1 ring-[#1677ff]/25'
                    : store.activeGroupId === grp.id
                      ? 'border-blue-200/90 bg-blue-50/25 shadow-2xs'
                      : 'border-slate-200/80 bg-white shadow-2xs hover:border-blue-200 hover:bg-blue-50/30 hover:shadow-xs'
                ]"
                @click="selectGroup(grp.id)"
              >
                <div class="flex items-start gap-2 min-w-0 flex-1 pr-1">
                  <GripVertical class="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 shrink-0 cursor-grab active:cursor-grabbing mt-0.5" />
                  <span
                    class="flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10.5px] font-semibold transition-colors mt-0.5"
                    :class="[
                      store.selectedType === 'group' && store.selectedId === grp.id
                        ? 'bg-[#1677ff] text-white'
                        : store.activeGroupId === grp.id
                          ? 'bg-blue-100 text-[#1677ff]'
                          : 'bg-slate-100 text-slate-500'
                    ]"
                  >
                    {{ Number(gIdx) + 1 }}
                  </span>
                  <div class="min-w-0 flex-1">
                    <div
                      class="text-[12px] break-words leading-snug"
                      :class="[
                        store.selectedType === 'group' && store.selectedId === grp.id
                          ? 'font-bold text-[#1677ff]'
                          : 'font-medium text-slate-700'
                      ]"
                      :title="getRiskGroupDisplayTitle(grp, Number(gIdx))"
                    >
                      {{ getRiskGroupDisplayTitle(grp, Number(gIdx)) }}
                    </div>
                    <div class="text-[10.5px] text-slate-400 mt-0.5 truncate">
                      {{ t('risk.questionsCount', undefined, { count: getRiskGroupQuestionCount(grp.id) }) }}
                    </div>
                  </div>
                </div>

                <a-popconfirm
                  v-if="store.pages[0].groups.length > 1"
                  :content="t('risk.deleteGroupConfirm')"
                  position="tr"
                  type="error"
                  :ok-text="t('modal.confirm')"
                  :cancel-text="t('modal.cancel')"
                  @ok="deleteQuestionGroup(grp.id)"
                >
                  <button
                    type="button"
                    class="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer shrink-0 mt-0.5"
                    @click.stop
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                  </button>
                </a-popconfirm>
              </div>
            </div>

            <div class="pt-1">
              <button
                type="button"
                class="group flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-slate-300/90 bg-white py-2 px-3 text-[12px] font-medium text-slate-600 transition-all duration-180 hover:border-[#1677ff] hover:bg-blue-50/40 hover:text-[#1677ff] hover:shadow-xs cursor-pointer"
                @click="handleRiskAddGroup"
              >
                <span class="flex h-4.5 w-4.5 items-center justify-center rounded bg-slate-100 text-slate-500 transition-all duration-200 group-hover:bg-[#1677ff] group-hover:text-white">
                  <Plus class="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span>{{ t('risk.addGroup') }}</span>
              </button>
            </div>
          </div>

          <div v-show="activeTab === 'pages' && !isRisk" class="space-y-2">
            <div
              v-for="(page, idx) in store.pages"
              :key="page.id"
              class="figma-page-row group relative flex items-start justify-between p-2 rounded-md border cursor-pointer transition-all duration-150"
              :class="[
                (store.selectedType === 'page' && store.selectedId === page.id)
                  ? 'border-[#1677ff] bg-blue-50/50 shadow-xs ring-1 ring-[#1677ff]/25'
                  : store.activePageId === page.id
                    ? 'border-blue-200/90 bg-blue-50/25 shadow-2xs'
                    : 'border-slate-200/80 bg-white shadow-2xs hover:border-blue-200 hover:bg-blue-50/30 hover:shadow-xs'
              ]"
              @click="focusPage(page.id)"
            >
              <div class="flex items-start gap-2 min-w-0 flex-1 pr-2">
                <span
                  class="flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10.5px] font-semibold transition-colors mt-0.5"
                  :class="[
                    (store.selectedType === 'page' && store.selectedId === page.id)
                      ? 'bg-[#1677ff] text-white shadow-2xs'
                      : store.activePageId === page.id
                        ? 'bg-blue-100 text-[#1677ff]'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-[#1677ff]'
                  ]"
                >
                  {{ idx + 1 }}
                </span>

                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span
                      class="text-[12px] break-words leading-snug transition-colors"
                      :class="[
                        (store.selectedType === 'page' && store.selectedId === page.id)
                          ? 'font-bold text-[#1677ff]'
                          : store.activePageId === page.id
                            ? 'font-semibold text-slate-800'
                            : 'font-medium text-slate-700 group-hover:text-[#1677ff]'
                      ]"
                      :title="getPageDisplayInfo(page, idx).mainTitle"
                    >
                      {{ getPageDisplayInfo(page, idx).mainTitle }}
                    </span>
                    <Lock v-if="page.pageType === 'system_profile'" class="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                  </div>
                  <div class="text-[10.5px] text-slate-400 mt-0.5 truncate">
                    {{ getPageDisplayInfo(page, idx).subtitle }}
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-0.5 shrink-0">
                <a-popconfirm
                  v-if="idx > 0"
                  :content="t('sidebar.deletePagePrompt')"
                  position="tr"
                  type="error"
                  :ok-text="t('modal.confirm')"
                  :cancel-text="t('modal.cancel')"
                  @ok="handleDeletePage(page.id)"
                >
                  <button
                    type="button"
                    class="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                    :title="t('prop.deletePage')"
                    @click.stop
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                  </button>
                </a-popconfirm>
              </div>
            </div>

            <div class="pt-1.5">
              <button
                type="button"
                class="group flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-slate-300/90 bg-white py-2 px-3 text-[12px] text-slate-600 transition-all duration-180 hover:border-[#1677ff] hover:bg-blue-50/40 hover:text-[#1677ff] hover:shadow-xs active:scale-[0.99] cursor-pointer"
                @click="handleAddNewPage"
              >
                <span class="flex h-4.5 w-4.5 items-center justify-center rounded bg-slate-100 text-slate-500 transition-all duration-200 group-hover:bg-[#1677ff] group-hover:text-white group-hover:rotate-90">
                  <Plus class="h-3 w-3 stroke-[2.5]" />
                </span>
                <span class="text-[13px]">{{ t('sidebar.addCanvasPage') }}</span>
              </button>
            </div>
          </div>

          <div v-show="activeTab === 'languages'" class="space-y-4">
            <!-- 待翻译表单页面区：采用完全一致的 figma-page-row 规范 -->
            <section>
              <div class="flex items-center justify-between mb-2 pl-0.5 text-[11px] font-semibold tracking-wide text-slate-500">
                <span>{{ t('trans.translatablePages') }}</span>
                <span class="font-mono text-[10.5px] text-slate-500 bg-slate-100/90 px-1.5 py-0.5 rounded">
                  {{ translatablePages.length }}
                </span>
              </div>

              <div v-if="translatablePages.length > 0" class="space-y-1.5">
                <div
                  v-for="(item, tIdx) in translatablePages"
                  :key="item.page.id"
                  class="figma-page-row group relative flex flex-col gap-1.5 p-2 rounded-md border cursor-pointer transition-all duration-150 select-none"
                  :class="[
                    activeTranslationPageId === item.page.id
                      ? 'border-[#165dff] bg-blue-50/40 shadow-xs ring-1 ring-[#165dff]/20'
                      : 'border-slate-200/80 bg-white shadow-2xs hover:border-blue-200 hover:bg-blue-50/30 hover:shadow-xs'
                  ]"
                  @click="handleSelectTranslationPage(item.page.id)"
                >
                  <!-- 第一行：序号 + 页面标题（展示完整支持换行） -->
                  <div class="flex items-start gap-2 min-w-0">
                    <span
                      class="flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10.5px] font-semibold transition-colors mt-0.5"
                      :class="[
                        activeTranslationPageId === item.page.id
                          ? 'bg-[#165dff] text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-[#165dff]'
                      ]"
                    >
                      {{ tIdx + 1 }}
                    </span>
                    <span
                      class="text-[12.5px] leading-snug font-medium transition-colors break-words flex-1 min-w-0"
                      :class="[
                        activeTranslationPageId === item.page.id
                          ? 'font-bold text-[#165dff]'
                          : 'text-slate-800 group-hover:text-[#165dff]'
                      ]"
                      :title="getPageDisplayInfo(item.page, item.index).mainTitle"
                    >
                      {{ getPageDisplayInfo(item.page, item.index).mainTitle }}
                    </span>
                  </div>

                  <!-- 第二行：左侧字段说明 + 右侧统一语义色状态徽标（100%绿色，未完成暖黄色） -->
                  <div class="flex items-center justify-between text-[11px] pl-7">
                    <span class="text-slate-400 font-mono text-[10.5px]">
                      {{ getPageDisplayInfo(item.page, item.index).subtitle }}
                    </span>

                    <div class="shrink-0 flex items-center gap-1.5">
                      <!-- 已完成：采用图片中所示的纯净圆形对勾图标 (CheckCircle2) -->
                      <template v-if="getPageMissingCount(item.page.id) === 0">
                        <CheckCircle2
                          class="w-4.5 h-4.5 text-[#00b42a] stroke-[1.8] shrink-0"
                          :title="t('trans.completed')"
                        />
                      </template>

                      <!-- 未完成：暖橙色标签（统一微圆角 + 圆形进度条 + 待译数量） -->
                      <template v-else>
                        <a-tag
                          size="small"
                          color="orange"
                          class="!rounded-[4px] !px-2 !py-0 !h-5 !text-[10.5px] font-medium flex items-center gap-1.5 leading-none shadow-2xs"
                        >
                          <template #icon>
                            <a-progress
                              type="circle"
                              size="mini"
                              :percent="getPageTranslationProgress(item.page.id) / 100"
                              status="normal"
                              color="#ff7d00"
                              track-color="rgba(255, 125, 0, 0.16)"
                              :width="11"
                              :stroke-width="2.2"
                            />
                          </template>
                          <span>{{ t('trans.countLeft', undefined, { count: getPageMissingCount(item.page.id) }) }}</span>
                        </a-tag>
                      </template>
                    </div>
                  </div>
                </div>
              </div>

              <div
                v-else
                class="rounded-md border border-dashed border-slate-200 bg-white/70 px-3 py-5 text-center text-[12px] text-slate-400"
              >
                {{ t('trans.noPagesToTranslate') }}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>


    <div
      v-if="store.leftSidebarVisible"
      class="sidebar-resize-handle-right absolute right-0 top-0 bottom-0 w-2 -mr-1 cursor-col-resize hover:bg-[#1677ff]/40 active:bg-[#1677ff] transition-colors z-40 group select-none flex items-center justify-center"
      :class="{ 'bg-[#1677ff]/60': isResizing }"
      :title="t('sidebar.resizeHandleTip')"
      @mousedown.prevent="startResize"
    >
      <div class="w-0.5 h-6 rounded-full bg-slate-300 group-hover:bg-[#1677ff] transition-colors"></div>
    </div>

    <a-modal
      v-model:visible="confirmModalVisible"
      :title="t('sidebar.confirmOverwriteTitle')"
      :width="380"
      :title-align="'start'"
      draggable
      unmount-on-close
      class="clean-confirm-modal"
      @cancel="confirmModalVisible = false"
    >
      <div class="text-[13px] text-slate-600 leading-normal">
        {{ t('sidebar.confirmOverwriteDesc', undefined, { pages: store.pages.length }) }}
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <a-button type="primary" status="warning" class="bg-amber-600 hover:bg-amber-700" @click="handleConfirmApplyTemplate">
            {{ t('sidebar.confirmOverwriteBtn') }}
          </a-button>
          <a-button @click="confirmModalVisible = false">
            {{ t('modal.cancel') }}
          </a-button>
        </div>
      </template>
    </a-modal>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import {
  store,
  isRisk,
  targetLocales,
  openTranslationWorkspace,
  closeTranslationWorkspace,
  syncTranslationUrlParams,
  resetCanvasView,
  addElement,
  focusOnPage,
  addPage,
  applyTemplateKey,
  selectPage,
  selectGroup,
  addQuestionGroup,
  deleteQuestionGroup,
  deletePage,
  markDirty
} from '@/core/store';
import {
  RISK_FIXED_OPTIONS,
  SCENARIO_TEMPLATES_META,
  RISK_SCENARIO_TEMPLATES_META,
  type ScenarioTemplateKey
} from '@/templates/recommend';
import { t, getPageText, getFieldText } from '@/core/i18n';
import { translationStats, getPageTranslationProgress } from '@/utils/translationHelper';
import { componentRegistry, getComponentIcon } from '@/registry/components';
import { syncDragPlaceholderHeight } from '@/utils/helpers';
import type { ComponentType, FormElement } from '@/types/schema';
import Sortable from 'sortablejs';
import InputElement from '@/components/canvas/elements/InputElement.vue';
import TextareaElement from '@/components/canvas/elements/TextareaElement.vue';
import SelectElement from '@/components/canvas/elements/SelectElement.vue';
import RadioElement from '@/components/canvas/elements/RadioElement.vue';
import CheckboxElement from '@/components/canvas/elements/CheckboxElement.vue';
import DateElement from '@/components/canvas/elements/DateElement.vue';
import CountryElement from '@/components/canvas/elements/CountryElement.vue';
import NationalityElement from '@/components/canvas/elements/NationalityElement.vue';
import SignatureElement from '@/components/canvas/elements/SignatureElement.vue';
import AlertElement from '@/components/canvas/elements/AlertElement.vue';
import PhoneElement from '@/components/canvas/elements/PhoneElement.vue';
import EmailElement from '@/components/canvas/elements/EmailElement.vue';
import UploadElement from '@/components/canvas/elements/UploadElement.vue';
import AgreementElement from '@/components/canvas/elements/AgreementElement.vue';
import {
  Component,
  LayoutTemplate,
  Files,
  Languages,
  Search,
  PanelLeft,
  Plus,
  ArrowRight,
  Lock,
  Trash2,
  Settings,
  HelpCircle,
  FileText,
  GripVertical,
  ListOrdered,
  CheckCircle2
} from '@lucide/vue';
import { Message } from '@arco-design/web-vue';
import { useSidebarResize } from '@/utils/useSidebarResize';
import { startAppTour } from '@/utils/useAppTour';

const emit = defineEmits(['open-template-gallery', 'open-create-canvas', 'open-create-form']);

const isSettingsDropdownOpen = ref(false);

function handleTriggerTour() {
  isSettingsDropdownOpen.value = false;
  startAppTour();
}

const activeTab = computed({
  get: () => {
    if (store.workspaceMode === 'translation') {
      return 'languages';
    }
    return store.sidebarTab;
  },
  set: (val: 'templates' | 'components' | 'pages' | 'languages') => {
    store.sidebarTab = val;
  }
});

function switchToBuilderTab(tab: 'templates' | 'components' | 'pages') {
  if (store.workspaceMode === 'translation') {
    closeTranslationWorkspace();
  }
  activeTab.value = tab;
}

const translatablePages = computed(() => {
  return store.pages
    .map((page, index) => ({ page, index }))
    .filter(item => item.page.pageType !== 'system_profile');
});

const activeTranslationPageId = computed(() => {
  const current = store.pages.find(p => p.id === store.activePageId && p.pageType !== 'system_profile');
  if (current) return current.id;
  const first = translatablePages.value[0];
  return first ? first.page.id : (store.pages[0]?.id || '');
});

function getPageMissingCount(pageId: string): number {
  const activeLoc = store.activeTargetLocale;
  const entry = translationStats.value.localeStats?.[activeLoc];
  if (!entry) return 0;
  return entry.missingItems.filter(item => item.pageId === pageId).length;
}

function handleSelectTranslationPage(pageId: string) {
  store.activePageId = pageId;
  syncTranslationUrlParams();
  nextTick(() => {
    resetCanvasView({ duration: 280 });
  });
}

const scenarioTemplates = computed(() =>
  isRisk.value ? RISK_SCENARIO_TEMPLATES_META : SCENARIO_TEMPLATES_META
);

const { isResizing, startResize } = useSidebarResize({
  getWidth: () => store.leftSidebarWidth,
  setWidth: (newWidth) => {
    store.leftSidebarWidth = newWidth;
  },
  min: 280,
  max: 500,
  direction: 'right'
});

const drawerTitle = computed(() => {
  if (activeTab.value === 'languages') {
    return t('trans.navTitle');
  }
  if (activeTab.value === 'templates') return t('sidebar.tabTemplates');
  if (activeTab.value === 'pages') {
    if (isRisk.value) {
      return t('risk.groupOutlineTitle');
    }
    return t('sidebar.tabPages');
  }
  return t('sidebar.tabComponents');
});

const drawerSubtitle = computed(() => {
  if (activeTab.value === 'languages') {
    return t('trans.navSubtitle');
  }
  if (activeTab.value === 'templates') return t('sidebar.subTemplates');
  if (activeTab.value === 'pages') {
    if (isRisk.value) {
      const count = store.pages[0]?.groups?.length || 0;
      return t('risk.groupCount', undefined, { count });
    }
    return `${store.pages.length} ${t('common.pagesUnit')}`;
  }
  return t('sidebar.subComponents');
});

const searchOpen = ref(false);
const searchQuery = ref('');
const searchInputRef = ref<HTMLInputElement | null>(null);

const filteredTemplates = computed(() => {
  const subject = store.lockedProfileType || store.preferredProfileType || store.meta.profileType || 'customer';
  const list = scenarioTemplates.value.filter(tpl => tpl.type === subject);
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return list;
  return list.filter(tpl =>
    tpl.i18n.zh.title.toLowerCase().includes(q) ||
    tpl.i18n.en.title.toLowerCase().includes(q) ||
    tpl.i18n.zh.desc.toLowerCase().includes(q) ||
    tpl.i18n.en.desc.toLowerCase().includes(q) ||
    tpl.i18n.zh.tag.toLowerCase().includes(q) ||
    tpl.i18n.en.tag.toLowerCase().includes(q) ||
    tpl.code.toLowerCase().includes(q)
  );
});

function toggleSearch() {
  searchOpen.value = !searchOpen.value;
  if (searchOpen.value) {
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  }
}

function handleSearchEsc() {
  searchQuery.value = '';
  searchOpen.value = false;
}

const confirmModalVisible = ref(false);
const pendingTemplateKey = ref<ScenarioTemplateKey | null>(null);

function handleSelectTemplate(tplKey: ScenarioTemplateKey) {
  pendingTemplateKey.value = tplKey;
  if (store.pages.length > 0) {
    confirmModalVisible.value = true;
    return;
  }
  handleConfirmApplyTemplate();
}

function handleConfirmApplyTemplate() {
  if (pendingTemplateKey.value) {
    applyTemplateKey(pendingTemplateKey.value);
    Message.success(t('sidebar.templateLoaded'));
    pendingTemplateKey.value = null;
  }
  confirmModalVisible.value = false;
}

function focusPage(pageId: string) {
  selectPage(pageId);
  focusOnPage(pageId, { duration: 400 });
}

function getPageDisplayInfo(page: any, _idx: number) {
  if (page.pageType === 'system_profile') {
    return {
      mainTitle: getPageText(page, 'title') || t('common.basicInfo'),
      subtitle: t('sidebar.systemPreset')
    };
  }

  const rawTitle = getPageText(page, 'title') || t('common.untitledPage');
  const match = rawTitle.match(/^(第[一二三四五六七八九十0-9]+部分|Part\s*\d+)[：:\s]+(.+)$/i);
  const fieldsCount = `${page.fields?.length || 0} ${t('common.fieldsUnit')}`;

  if (match) {
    return {
      mainTitle: match[2].trim(),
      subtitle: `${match[1].trim()} · ${fieldsCount}`
    };
  }

  return {
    mainTitle: rawTitle,
    subtitle: fieldsCount
  };
}

function handleAddNewPage() {
  addPage();
  Message.success(t('sidebar.pageAdded'));
}

function handleDeletePage(pageId: string) {
  deletePage(pageId);
  Message.success(t('sidebar.pageDeleted'));
}

const basicGroupRef = ref<HTMLElement | null>(null);
const businessGroupRef = ref<HTMLElement | null>(null);
const sidebarRiskGroupsRef = ref<HTMLElement | null>(null);
let basicSortable: Sortable | null = null;
let businessSortable: Sortable | null = null;
let sidebarRiskGroupsSortable: Sortable | null = null;

const isMac = ref(false);

function handleKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    store.leftSidebarVisible = true;
    activeTab.value = 'components';
    searchOpen.value = true;
    nextTick(() => {
      searchInputRef.value?.focus();
      searchInputRef.value?.select();
    });
  }
}

function initSidebarRiskGroupsSortable() {
  if (!isRisk.value || !sidebarRiskGroupsRef.value || sidebarRiskGroupsSortable) return;
  sidebarRiskGroupsSortable = new Sortable(sidebarRiskGroupsRef.value, {
    animation: 180,
    ghostClass: 'sortable-ghost',
    chosenClass: 'drag-chosen',
    fallbackClass: 'sidebar-group-drag-fallback',
    forceFallback: true,
    fallbackOnBody: true,
    draggable: '.sidebar-risk-group-item',
    filter: 'button',
    preventOnFilter: false,
    onUpdate(evt) {
      const page = store.pages[0];
      if (!page?.groups || evt.oldIndex === undefined || evt.newIndex === undefined || evt.oldIndex === evt.newIndex) return;
      const groups = [...page.groups];
      const [moved] = groups.splice(evt.oldIndex, 1);
      if (moved) {
        groups.splice(evt.newIndex, 0, moved);
        page.groups = groups;
        const firstGroupId = groups[0]?.id;
        page.fields = groups.flatMap(g =>
          page.fields.filter(f => (f.groupId || firstGroupId) === g.id)
        );
        selectGroup(moved.id);
        markDirty();
      }
    }
  });
}

watch(
  () => [isRisk.value, Boolean(store.pages[0]?.groups), activeTab.value],
  () => {
    nextTick(() => {
      initSidebarRiskGroupsSortable();
    });
  },
  { immediate: true }
);

onMounted(() => {
  isMac.value = /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
  window.addEventListener('keydown', handleKeydown);
  initDragSources();
  initSidebarRiskGroupsSortable();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
  stopDragOutsideTracking();
  if (basicSortable) {
    basicSortable.destroy();
    basicSortable = null;
  }
  if (businessSortable) {
    businessSortable.destroy();
    businessSortable = null;
  }
  if (sidebarRiskGroupsSortable) {
    sidebarRiskGroupsSortable.destroy();
    sidebarRiskGroupsSortable = null;
  }
});

let lastComponentDragEndAt = 0;

/** 检测指针是否处于任意可投放的画布页面卡片内 */
function isPointInEditableFrame(clientX: number, clientY: number): boolean {
  const frames = document.querySelectorAll<HTMLElement>(
    '.mobile-frame:not([data-page-type="system_profile"]):not([data-translation-frame="true"])'
  );
  for (const frame of frames) {
    const rect = frame.getBoundingClientRect();
    if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
      return true;
    }
  }
  return false;
}

function handleDragPointerMove(e: PointerEvent | MouseEvent | TouchEvent) {
  const point = 'touches' in e && e.touches.length ? e.touches[0] : (e as MouseEvent);
  if (typeof point?.clientX !== 'number' || typeof point?.clientY !== 'number') return;
  const inside = isPointInEditableFrame(point.clientX, point.clientY);
  document.body.classList.toggle('drag-outside-canvas', !inside);
}

function startDragOutsideTracking() {
  document.body.classList.add('drag-outside-canvas');
  window.addEventListener('pointermove', handleDragPointerMove, { passive: true });
  window.addEventListener('mousemove', handleDragPointerMove, { passive: true });
  window.addEventListener('touchmove', handleDragPointerMove, { passive: true });
}

function stopDragOutsideTracking() {
  document.body.classList.remove('drag-outside-canvas');
  window.removeEventListener('pointermove', handleDragPointerMove);
  window.removeEventListener('mousemove', handleDragPointerMove);
  window.removeEventListener('touchmove', handleDragPointerMove);
}

function initDragSources() {
  const dragOptions: Sortable.Options = {
    group: {
      name: 'shared',
      pull: 'clone',
      put: false
    },
    sort: false,
    animation: 150,
    ghostClass: 'sortable-ghost',
    chosenClass: 'drag-chosen',
    fallbackClass: 'drag-fallback',
    forceFallback: true,
    fallbackOnBody: true,
    fallbackTolerance: 4,
    draggable: '.component-item',
    onStart(evt) {
      store.isDraggingComponent = true;
      document.body.classList.add('is-dragging-component');
      startDragOutsideTracking();
      const type = evt.item?.getAttribute('data-type');
      if (type) {
        syncDragPlaceholderHeight(type);
      }
      const fallback = document.querySelector('body > .drag-fallback') as HTMLElement;
      if (fallback) {
        fallback.style.height = 'auto';
      }
    },
    onEnd(evt) {
      lastComponentDragEndAt = Date.now();
      store.isDraggingComponent = false;
      document.body.classList.remove('is-dragging-component');
      stopDragOutsideTracking();
      syncDragPlaceholderHeight(null);

      if (evt.clone && evt.clone.parentNode && evt.item) {
        evt.clone.parentNode.replaceChild(evt.item, evt.clone);
      }
    }
  };

  if (basicGroupRef.value) basicSortable = new Sortable(basicGroupRef.value, dragOptions);
  if (businessGroupRef.value) businessSortable = new Sortable(businessGroupRef.value, dragOptions);
}

const getIcon = getComponentIcon;

const ghostComponentMap: Record<ComponentType, any> = {
  input: InputElement,
  textarea: TextareaElement,
  select: SelectElement,
  radio: RadioElement,
  checkbox: CheckboxElement,
  date: DateElement,
  country: CountryElement,
  nationality: NationalityElement,
  signature: SignatureElement,
  alert: AlertElement,
  phone: PhoneElement,
  email: EmailElement,
  upload: UploadElement,
  agreement: AgreementElement
};

function getGhostComponent(type: ComponentType) {
  return ghostComponentMap[type] || InputElement;
}

function createGhostElement(type: ComponentType): FormElement {
  const meta = componentRegistry[type];
  const defaultData = meta ? meta.defaultData() : {};
  if (isRisk.value) {
    return {
      id: `ghost_${type}`,
      type: 'radio',
      key: `ghost_${type}`,
      required: true,
      showLabel: true,
      layout: 'inline',
      weight: 1,
      i18n: {},
      options: JSON.parse(JSON.stringify(RISK_FIXED_OPTIONS))
    };
  }
  const ghostI18n = JSON.parse(JSON.stringify(defaultData.i18n || {}));
  for (const loc of Object.keys(ghostI18n)) delete ghostI18n[loc].label;
  return {
    id: `ghost_${type}`,
    type,
    key: `ghost_${type}`,
    required: defaultData.required !== undefined ? defaultData.required : true,
    showLabel: defaultData.showLabel !== false,
    helpPosition: 'right',
    ...defaultData,
    i18n: ghostI18n,
    options: defaultData.options ? JSON.parse(JSON.stringify(defaultData.options)) : undefined
  };
}

const ghostElements = computed<Record<ComponentType, FormElement>>(() => {
  const map: Partial<Record<ComponentType, FormElement>> = {};
  for (const type of Object.keys(componentRegistry) as ComponentType[]) {
    map[type] = createGhostElement(type);
  }
  return map as Record<ComponentType, FormElement>;
});

function getGhostElement(type: ComponentType) {
  return ghostElements.value[type] || createGhostElement(type);
}

const filteredBasicComponents = computed(() => {
  const all = Object.values(componentRegistry).filter(c =>
    isRisk.value ? c.type === 'radio' : c.category === 'basic'
  );
  if (!searchQuery.value.trim()) return all;
  const q = searchQuery.value.trim().toLowerCase();
  return all.filter(
    c =>
      Boolean(c.i18n?.zh?.label?.toLowerCase().includes(q)) ||
      Boolean(c.i18n?.en?.label?.toLowerCase().includes(q)) ||
      c.type.toLowerCase().includes(q)
  );
});

const filteredBusinessComponents = computed(() => {
  if (isRisk.value) return [];
  const all = Object.values(componentRegistry).filter(c => c.category === 'business');
  if (!searchQuery.value.trim()) return all;
  const q = searchQuery.value.trim().toLowerCase();
  return all.filter(
    c =>
      Boolean(c.i18n?.zh?.label?.toLowerCase().includes(q)) ||
      Boolean(c.i18n?.en?.label?.toLowerCase().includes(q)) ||
      c.type.toLowerCase().includes(q)
  );
});

const noSearchResult = computed(() => {
  return (
    searchQuery.value.trim().length > 0 &&
    filteredBasicComponents.value.length === 0 &&
    filteredBusinessComponents.value.length === 0
  );
});

function getRiskGroupDisplayTitle(grp: any, idx: number): string {
  const custom = grp.i18n?.[store.currentLocale === 'en' ? 'en' : 'zh']?.title?.trim();
  return custom || t('risk.defaultGroupTitle', undefined, { index: idx + 1 });
}

function handleRiskAddGroup() {
  addQuestionGroup();
  Message.success(t('risk.groupCreated'));
}

function getRiskGroupQuestionCount(groupId: string): number {
  const page = store.pages[0];
  if (!page) return 0;
  const firstGroupId = page.groups?.[0]?.id;
  return (page.fields || []).filter(f => (f.groupId || firstGroupId) === groupId).length;
}

function handleComponentClick(type: ComponentType) {
  if (store.isDraggingComponent || Date.now() - lastComponentDragEndAt < 300) return;
  const activePage = store.pages.find(p => p.id === store.activePageId) || store.pages[1] || store.pages[0];
  if (!activePage) return;
  addElement(type, activePage.id);
  Message.success(t('sidebar.componentAdded'));
}
</script>

<style scoped>
.figma-activity-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 56px;
  min-height: 48px;
  padding: 5px 2px;
  border-radius: 8px;
  color: #64748b;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.16s ease;
  user-select: none;
  box-sizing: border-box;
}

.figma-activity-btn:hover {
  background: #f1f5f9;
  color: #1e293b;
}

.figma-activity-btn.is-icon-only {
  width: 36px;
  height: 36px;
  min-height: 36px;
  padding: 0;
  border-radius: 7px;
}

.figma-activity-btn.active {
  background: #e6f4ff;
  color: #1677ff;
  font-weight: 600;
}

.figma-page-count-badge {
  position: absolute;
  top: 3px;
  right: 5px;
  font-size: 8.5px;
  line-height: 1;
  padding: 1.5px 4px;
  border-radius: 9999px;
  background: #1677ff;
  color: white;
  font-weight: bold;
}

.figma-search-input :deep(.arco-input-wrapper) {
  border-radius: 7px;
  background-color: #ffffff;
  border-color: #e2e8f0;
}

.figma-search-input :deep(.arco-input-wrapper:hover) {
  border-color: #91caff;
}

.figma-search-input :deep(.arco-input-wrapper:focus-within) {
  border-color: #1677ff;
  box-shadow: 0 0 0 1px #1677ff;
}

.figma-page-row:hover {
  border-color: #91caff;
}

.clean-confirm-modal :deep(.arco-modal) {
  border-radius: 6px;
}

.clean-confirm-modal :deep(.arco-modal-body) {
  padding: 14px 16px;
}
</style>
