<template>
  <el-dialog v-model="visible" :title="$t('source.managerTitle')" width="600px" align-center append-to-body :close-on-click-modal="false" class="source-manager-dialog">
    <!-- 源列表 -->
    <div class="source-list">
      <div v-if="sources.length === 0" class="empty-sources">
        <el-icon class="empty-icon">
          <DocumentRemove />
        </el-icon>
        <p>{{ $t('source.emptySources') }}</p>
        <p class="hint">{{ $t('source.emptySourcesHint') }}</p>
      </div>

      <div v-for="source in sources" :key="source.id" class="source-item">
        <div class="source-header">
          <div class="source-info">
            <span class="source-name">{{ source.name }}</span>
            <span v-if="source.icon" class="source-icon">{{ source.icon }}</span>
            <el-icon v-else class="source-icon"><Headset /></el-icon>
            <span class="source-version">v{{ source.version || '1.0.0' }}</span>
          </div>
          <el-button type="danger" text circle @click="handleRemoveSource(source)">
            <el-icon>
              <Close />
            </el-icon>
          </el-button>
        </div>
        <div class="source-options">
          <el-checkbox v-model="source.allowUpdatePopup" @change="handleUpdateSourceOption">
            {{ $t('source.allowUpdatePopup') }}
          </el-checkbox>
        </div>
      </div>
    </div>

    <!-- 说明和提示 -->
    <div class="source-footer">
      <p class="warning-text">
        <el-icon>
          <Warning />
        </el-icon>
        {{ $t('source.securityWarning') }}
      </p>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button size="large" @click="handleOnlineImport">
          {{ $t('source.onlineImport') }}
        </el-button>
        <el-button size="large" @click="handleLocalImport">
          {{ $t('source.localImport') }}
        </el-button>
      </div>
    </template>

    <!-- 在线导入对话框 -->
    <el-dialog v-model="onlineImportVisible" :title="$t('source.onlineImport')" width="500px" align-center append-to-body>
      <el-form label-position="top">
        <el-form-item :label="$t('source.sourceUrl')">
          <el-input v-model="onlineImportUrl" :placeholder="$t('source.sourceUrlPlaceholder')" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="onlineImportVisible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="importing" @click="confirmOnlineImport">
          {{ $t('source.importBtn') }}
        </el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script setup lang="ts">
import type { MusicSource } from '@/types/settings';
import { Close, DocumentRemove, Headset, Warning } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n()

const props = defineProps<{
  modelValue: boolean
  sources: MusicSource[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:sources': [sources: MusicSource[]]
  'import-source': [type: 'online' | 'local', url?: string]
  'remove-source': [source: MusicSource]
}>()

const visible = ref(props.modelValue)
const sources = ref<MusicSource[]>([...props.sources])
const onlineImportVisible = ref(false)
const onlineImportUrl = ref('')
const importing = ref(false)

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

watch(() => props.sources, (val) => {
  sources.value = [...val]
}, { deep: true })

const handleRemoveSource = (source: MusicSource) => {
  emit('remove-source', source)
}

const handleUpdateSourceOption = () => {
  emit('update:sources', sources.value)
}

const handleOnlineImport = () => {
  onlineImportUrl.value = ''
  onlineImportVisible.value = true
}

const handleLocalImport = async () => {
  emit('import-source', 'local')
}

const confirmOnlineImport = async () => {
  if (!onlineImportUrl.value.trim()) {
    ElMessage.warning(t('source.urlRequired'))
    return
  }

  importing.value = true
  try {
    emit('import-source', 'online', onlineImportUrl.value)
    onlineImportVisible.value = false
    ElMessage.success(t('source.importing'))
  } finally {
    importing.value = false
  }
}
</script>

<style lang="scss">
.source-manager-dialog {
  .el-dialog__body {
    padding-top: 10px;
  }
}
</style>

<style lang="scss" scoped>
.source-list {
  max-height: min(300px, 42vh);
  overflow-y: auto;
  margin-bottom: $spacing-lg;
}

.empty-sources {
  text-align: center;
  padding: $spacing-xl;
  color: $text-muted;

  .empty-icon {
    font-size: 48px;
    margin-bottom: $spacing-md;
    opacity: 0.5;
  }

  .hint {
    font-size: $font-size-sm;
    margin-top: $spacing-xs;
  }
}

.source-item {
  background: var(--surface-bg);
  border: 1px solid var(--surface-border);
  border-radius: 16px;
  padding: $spacing-md;
  margin-bottom: $spacing-sm;

  &:last-child {
    margin-bottom: 0;
  }
}

.source-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $spacing-sm;
}

.source-info {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: $spacing-sm;
  min-width: 0;

  .source-name {
    font-weight: 500;
    font-size: $font-size-base;
    min-width: 0;
    overflow-wrap: break-word;
  }

  .source-icon {
    font-size: 16px;
  }

  .source-version {
    font-size: $font-size-sm;
    color: $text-muted;
  }
}

.source-options {
  padding-inline-start: $spacing-xs;
}

.source-footer {
  border-top: 1px solid $border-color-light;
  padding-top: $spacing-md;

  .warning-text {
    display: flex;
    align-items: flex-start;
    gap: $spacing-xs;
    font-size: $font-size-sm;
    color: $warning-color;
    background: rgba(230, 162, 60, 0.1);
    padding: $spacing-sm;
    border-radius: $border-radius-sm;

    .el-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }
  }
}

.dialog-footer {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-md;
  justify-content: center;

  .el-button {
    min-width: 120px;
  }
}
</style>
