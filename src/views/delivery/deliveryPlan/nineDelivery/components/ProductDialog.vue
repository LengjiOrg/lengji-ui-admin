<template>
  <Dialog v-model="dialogVisible" title="添加商品" width="60%">
    <!-- 搜索表单 -->
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item>
        <el-input
          v-model="queryParams.keyword"
          placeholder="请输入商品编码/名称搜索"
          clearable
          style="width: 300px"
          @input="handleSearch"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 商品表格 -->
    <el-table
      v-loading="loading"
      :data="filteredProductList"
      ref="productTableRef"
      @selection-change="handleSelectionChange"
      max-height="400"
      row-key="productCode"
    >
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column prop="productCode" label="商品编码" width="120" />
      <el-table-column prop="productName" label="商品名" show-overflow-tooltip />
    </el-table>

    <!-- 弹框底部 -->
    <template #footer>
      <el-button type="primary" @click="handleConfirm" :disabled="!selectedProducts.length">
        确定({{ selectedProducts.length }})
      </el-button>
      <el-button @click="handleCancel">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed, nextTick } from 'vue'
import { ElTable, ElMessage } from 'element-plus'
import { queryProduct } from '@/api/base/goods'

defineOptions({ name: 'ProductDialog' })

const emit = defineEmits<{
  confirm: [products: any[]]
}>()

const props = defineProps<{
  selectedProductsProps: any[]
}>()

// 响应式数据
const dialogVisible = ref(false)
const loading = ref(false)
const allProductList = ref<any[]>([]) // 存储所有原始数据
const selectedProducts = ref<any[]>([])
const productTableRef = ref<InstanceType<typeof ElTable>>()
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  keyword: ''
})

// 计算属性：本地过滤数据
const filteredProductList = computed(() => {
  if (!queryParams.keyword.trim()) {
    return allProductList.value
  }

  const keyword = queryParams.keyword.toLowerCase()
  return allProductList.value.filter((item) => {
    const productCode = (item.productCode || '').toLowerCase()
    const productName = (item.productName || '').toLowerCase()
    return productCode.includes(keyword) || productName.includes(keyword)
  })
})

// 监听弹框关闭
watch(dialogVisible, (newVal: boolean) => {
  if (!newVal) {
    resetForm()
  }
})

// 监听过滤后的数据变化，重新设置选中状态
watch(filteredProductList, () => {
  nextTick(() => {
    setTableSelection()
  })
})

/** 加载所有商品数据 */
const loadAllData = async () => {
  loading.value = true
  try {
    const data = await queryProduct({ pageFlag: false })
    allProductList.value = data.list || []

    // 数据加载完成后设置选中状态
    await nextTick()
    setTableSelection()
  } catch (error) {
    console.error('获取商品列表失败:', error)
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

/** 设置表格选中状态 */
const setTableSelection = () => {
  if (!productTableRef.value || selectedProducts.value.length === 0) {
    return
  }

  // 清空当前选中状态
  productTableRef.value.clearSelection()
  const selectedCodes = selectedProducts.value.map((item) => item.productCode)
  // 根据已选择的数据设置表格选中状态
  filteredProductList.value.forEach((row) => {
    const isSelected = selectedCodes.includes(row.productCode)
    if (isSelected) {
      productTableRef.value?.toggleRowSelection(row, true)
    }
  })
}

/** 本地搜索处理 */
const handleSearch = () => {
  // 本地搜索不需要额外处理，computed属性会自动更新
  // 搜索时不清空已选择的数据，只是重新设置表格选中状态
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.keyword = ''
  // 重置搜索时，重新设置表格选中状态
  nextTick(() => {
    setTableSelection()
  })
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: any[]) => {
  selectedProducts.value = selection
}

/** 确定按钮 */
const handleConfirm = () => {
  if (selectedProducts.value.length === 0) {
    ElMessage.warning('请选择商品')
    return
  }

  emit('confirm', selectedProducts.value)
  dialogVisible.value = false
}

/** 取消按钮 */
const handleCancel = () => {
  dialogVisible.value = false
}

/** 重置表单 */
const resetForm = () => {
  selectedProducts.value = []
  queryParams.keyword = ''
  if (productTableRef.value) {
    productTableRef.value.clearSelection()
  }
}

/** 打开弹框 */
const open = () => {
  dialogVisible.value = true

  // 设置已选择的数据
  selectedProducts.value = [...(props.selectedProductsProps || [])]

  // 如果还没有加载数据，则加载
  if (allProductList.value.length === 0) {
    loadAllData()
  } else {
    // 如果数据已经加载，直接设置选中状态
    nextTick(() => {
      setTableSelection()
    })
  }
}

// 暴露方法
defineExpose({
  open
})
</script>

<style lang="scss" scoped>
.el-table {
  margin: 10px 0;
}
</style>
