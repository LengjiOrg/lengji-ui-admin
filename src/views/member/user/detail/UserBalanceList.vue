<template>
  <div>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="交易编号" prop="id" />
      <el-table-column label="交易类型" prop="type" />
      <el-table-column label="交易金额" prop="price" />
      <el-table-column label="交易时间" prop="createTime" />
      <el-table-column label="备注" prop="remark" />
    </el-table>
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </div>
</template>

<script lang="ts" setup>
defineOptions({ name: 'UserBalanceList' })

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  walletId: 0
})

const props = defineProps<{
  walletId: number
}>()

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    // TODO: 这里需要调用实际的API
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

/** 初始化 */
onMounted(() => {
  queryParams.walletId = props.walletId
  getList()
})
</script>
