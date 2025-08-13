<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="110px"
      :disabled="isDetail"
    >
      <el-form-item label="上级分类" prop="owner" required>
        <el-tree-select
          v-model="formData.owner"
          :data="categoryTree"
          :props="treeProps"
          placeholder="请选择"
          :disabled="isDetail"
          check-strictly
          :default-expanded-keys="[0]"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="物料分类编码" prop="code" required>
        <el-input v-model="formData.code" placeholder="请输入" :disabled="!isCreate">
          <template v-if="isCreate && formData.owner" #prepend>
            <span v-if="formData.owner" class="input-prefix">{{ ownerCode }}</span>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="物料分类名称" prop="name" required>
        <el-input v-model="formData.name" placeholder="请输入" :disabled="isDetail" />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number
          v-model="formData.sort"
          :min="0"
          :max="999"
          :disabled="isDetail"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="备注" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          placeholder="请输入备注"
          :disabled="isDetail"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button v-if="!isDetail" type="primary" @click="submitForm">保存</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import {
  getClassificationList,
  createClassification,
  updateClassification
} from '@/api/baseInfo/materialProperties'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'

const emit = defineEmits(['success'])
const message = useMessage()
const { t } = useI18n()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isDetail = ref(false)
const isCreate = ref(false)

const formData = reactive({
  id: undefined,
  owner: 0,
  code: '',
  name: '',
  sort: 0,
  description: ''
})
const formRules = {
  owner: [{ required: true, message: '请选择上级分类', trigger: 'change' }],
  code: [{ required: true, message: '请输入物料分类编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入物料分类名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}
const formRef = ref()
const categoryTree = ref([
  {
    id: 0,
    label: '顶级分类',
    children: []
  }
])
const treeProps = { label: 'label', value: 'id', children: 'children' }
function findNodeCode(tree, id) {
  for (const node of tree) {
    if (node.id === id) return node.code
    if (node.children?.length) {
      const code = findNodeCode(node.children, id)
      if (code) return code
    }
  }
  return ''
}
const ownerCode = computed(() => {
  return formData.owner ? findNodeCode(categoryTree.value[0].children, formData.owner) : ''
})

const open = async (type: 'create' | 'update' | 'detail', data?: any) => {
  dialogVisible.value = true
  isCreate.value = type === 'create'
  isDetail.value = type === 'detail'
  dialogTitle.value =
    type === 'create' ? '新建物料分类' : type === 'update' ? '编辑物料分类' : '物料分类详情'

  // 获取分类树
  const treeData = await getClassificationList({})
  categoryTree.value[0].children = fixTreeChildren(treeData || [])

  if (data) Object.assign(formData, { ...data, owner: data.owner ? data.owner : 0 })
  else
    Object.assign(formData, {
      id: undefined,
      owner: 0,
      code: '',
      name: '',
      sort: 0,
      description: ''
    })
}
const submitForm = () => {
  // 校验并提交
  if (isCreate.value) {
    handleCreateClassify(formData)
  } else {
    handleUpdateClassify(formData)
  }
}
const handleCreateClassify = async (formData) => {
  try {
    await createClassification({
      name: formData.name,
      code: formData.owner ? ownerCode.value + '' + formData.code : formData.code,
      owner: formData.owner ? ownerCode.value : null,
      sort: formData.sort,
      description: formData.description
    })
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    emit('success')
  } catch (error: any) {
    message.error(error.message)
  }
}
const handleUpdateClassify = async (formData) => {
  try {
    await updateClassification({
      id: formData.id,
      name: formData.name,
      code: formData.code,
      owner: formData.owner ? formData.owner : null,
      sort: formData.sort,
      description: formData.description
    })
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    emit('success')
  } catch (error: any) {
    message.error(error.message)
  }
}

// 递归处理 children=null，补充 label 字段
function fixTreeChildren(list) {
  return (list || []).map((item) => {
    const children = Array.isArray(item.children) ? fixTreeChildren(item.children) : []
    return {
      ...item,
      label: item.name,
      children
    }
  })
}

defineExpose({ open })
</script>

<style scoped>
.input-prefix {
  --el-input-inner-height: calc(var(--el-input-height, 32px) - 2px);

  margin-right: 0;
  font-family: inherit;
  font-size: 14px;
  line-height: normal;
  color: var(--el-input-text-color, var(--el-text-color-regular));
  flex-grow: 1;
}
</style>
