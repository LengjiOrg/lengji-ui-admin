<template>
  <ContentWrap>
    <FilterForm
      v-model="columns"
      :items="columns"
      :labelWidth="100"
      :itemsPerRow="4"
      @submit="handleFilterSubmit"
      @reset="handleFilterReset"
    >
      <template #extraActions>
        <div>
          <el-button v-hasPermi="['delivery:route:add']" type="primary" plain @click="openForm('create')">
            <Icon icon="ep:plus" class="mr-5px" /> 新建
          </el-button>
          <el-button v-hasPermi="['delivery:route:export']" :loading="exportLoading" type="success" plain @click="handleExport">
            <Icon icon="ep:download" class="mr-5px" /> 导出Excel
          </el-button>
        </div>
      </template>
    </FilterForm>
  </ContentWrap>
  <!-- 列表 -->
  <ContentWrap class="table-config-content">
    <RightToolbar
      storage-key="purchaseOrderColumnSetting"
      class="config-btn"
      :columns="columns"
      @update:columns="handleUpdateColumns"
    />
    <el-table
      :default-sort="{ prop: 'date', order: 'descending' }"
      :data="list"
      height="550"
      border
      ref="tableRef"
      class="draggable-table"
      style="width: 100%"
      :row-key="getRowKey"
      v-loading="loading"
      @sort-change="handleSortChange"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        v-for="col in selectedColumns"
        :key="col.key"
        :prop="col.key"
        :label="col.label"
        :width="col.width"
        :fixed="col.fixed"
        :edit="edit"
        :sortable="col.sortable"
        :formatter="col.formatter || formatter"
        align="center"
      >
        <template #default="{ row }" v-if="col.render">
          <component :is="() => col.render(h, { row })" />
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
  <RouteForm :sendTypes="sendTypes" :typeList="typeList" ref="formRef" @success="getList" />
</template>

<script setup lang="ts" name="wareHouse">
import { ref, computed, h, watchEffect } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import dayjs from 'dayjs'
import { DeliveryLineApi } from '@/api/delivery'
// import StockOutForm from './StockOutForm/index.vue'
// import StockOutDetail from './StockOutForm/detail.vue'
import { object } from 'vue-types'
import * as DeptApi from '@/api/system/dept'
import { checkPermi } from "@/utils/permission"; // 权限判断函数
import { queryOut, deleteOut, recallOut, distributeOut, exportOut } from '@/api/stock/outStock'
import { queryDictData } from '@/api/purchase'
import RouteForm from './RouteForm/index.vue'
import router from '@/router'

/** 基础仓库信息 列表 */
defineOptions({ name: 'Warehouse' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const typeList = ref([])
const getTypeList = async () => {
  const res = await queryDictData({
    dictType: 'delivery_plan_branch_line',
    page: 1, pageSize: 100, pageFlag: false
  })
  typeList.value = res.list
}
// 配送类别
const sendTypes = ref([
  { label: '晨配', value: 1 },
  { label: '早配', value: 2 },
  { label: '午配', value: 3 },
  { label: '九点配', value: 4 }
])
const getSendTypeList = async () => {
  const res = await queryDictData({
    dictType: 'delivery_type',
    page: 1, pageSize: 100, pageFlag: false
  })
  sendTypes.value = res.list
}
// 原始列定义
const columns = ref([
  {
    key: 'typeName',
    label: '配送类别',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'type',
    options: sendTypes
  },
  {
    key: 'branchLine',
    label: '分拣线路',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'branchLine',
  },
  {
    key: 'storeCode',
    label: '门店编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeCode',
  },
  {
    key: 'storeName',
    label: '门店名称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeName',
  },
  {
    key: 'deliveryNo',
    label: '配送序号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'deliveryNo',
  },
  {
    key: 'departSort',
    label: '发车序号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'departSort',
  },
  {
    key: 'logisticsVehicleInfo',
    label: '物料车信息',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'logisticsVehicleInfo',
  },
  {
    key: 'updater',
    label: '修改人',
    sortable: true
  },
  {
    key: 'creator',
    label: '创建人',
    sortable: true
  },
  {
    key: 'createTime',
    label: '创建时间',
    sortable: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'updateTime',
    label: '修改时间',
    sortable: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'operation',
    label: '操作',
    fixed: 'right',
    width: 200,
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => openForm('detail', params.row.id)
          },
          '详情'
        )
      ]
      const removeBtn = checkPermi(['delivery:route:delete']) && h(
        ElButton,
        {
          type: 'danger',
          link: true,
          onClick: () => handleDelete(params.row.id)
        },
        '删除' // 已生效不能删除
      )
      let otherBtns = checkPermi(['delivery:route:edit']) && h(
        ElButton,
        {
          type: 'primary',
          link: true,
          onClick: () => openForm('edit', params.row.id)
        },
        '编辑'
      )
      return h('div', [...baseBtns, otherBtns, removeBtn])
    }
  }
])
const selectedColumns = ref(columns.value)

const loading = ref(true) // 列表的加载中
const list = ref([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  customTime: undefined,
  state: undefined,
  creator: undefined,
  receiptNo: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { customTime, ...rest } = queryParams;
    const customStartTime = customTime?.[0]
    const customEndTime = customTime?.[1]
    const data = await DeliveryLineApi.getLine({...rest, customStartTime, customEndTime})
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleFilterSubmit = (formData) => {
  Object.assign(queryParams, {
    ...queryParams,
    pageNo: 1,
    ...formData
  })
  getList()
}
// 筛选重置
const handleFilterReset = (formData) => {
  Object.assign(queryParams, {
    pageNo: 1,
    ...formData
  })
  getList()
}
/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}
const handleCopy = (id: number) => { 
  router.push(`/delivery/routeManage/AddPlan?id=${id}`)
}
const openDetail = (id: number) => {
  router.push(`/delivery/routeManage/DetailPlan?id=${id}`)
}
/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm(`确定删除当前方案？`)
    // 发起删除
    await DeliveryLineApi.deleteLine({id})
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
     const { customTime, ...rest } = queryParams;
    const customStartTime = customTime?.[0]
    const customEndTime = customTime?.[1]
    const data = await DeliveryLineApi.exportLine({...rest, customStartTime, customEndTime})
    download.excel(data, '配送线路.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
const handleRevert = async (id) => {
  try {
    // 撤销的二次确认
    await message.confirm('确定撤销当前单据？')
    const res = await recallOut({id})
    if (res) {
      message.success('撤销成功')
      // 刷新列表
      await getList()
    } else {
      message.error(res.msg || '撤销失败')
    }
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
  getTypeList()
  getSendTypeList()
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>
