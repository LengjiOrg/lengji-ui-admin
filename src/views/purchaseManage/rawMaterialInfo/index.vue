<template>
  <div class="table-config-container">
    <ContentWrap>
      <FilterForm
        v-model="columns"
        :items="columns"
        labelWidth="100"
        @submit="handleFilterSubmit"
        @reset="handleFilterReset"
      >
        <template #extraActions>
          <div>
            <el-button
              v-hasPermi="['system:role:export']"
              :loading="exportLoading"
              plain
              type="success"
              @click="handleExport"
            >
              <Icon class="mr-5px" icon="ep:download" /> 导出Excel
            </el-button>
          </div>
        </template>
      </FilterForm>
    </ContentWrap>
    <ContentWrap class="table-config-content">
      <RightToolbar
        class="float-right mb-10px inline-block"
        :columns="columns"
        @update:columns="handleUpdateColumns"
      />
      <el-table
        v-loading="loading"
        :data="list"
        style="width: 100%"
        class="no-wrap-table"
        border
        fit
        @sort-change="handleSortChange"
      >
        <el-table-column
          v-for="col in selectedColumns"
          :key="col.key"
          :prop="col.key"
          :label="col.label"
          :align="col.align"
          :show-overflow-tooltip="col.showOverflowTooltip"
          :formatter="col.formatter"
          :sortable="col.sortable"
          :min-width="col.minWidth"
          :width="col.width"
          :fixed="col.fixed"
          resizable
        >
          <template v-if="col.slot" #default="scope">
            <template v-if="col.key === 'statusName'">
              <el-tag :type="getStatusTagType(scope.row.status)">
                {{ scope.row.statusName }}
              </el-tag>
            </template>
            <template v-else-if="col.key === 'auditStatusName'">
              <el-tag :type="getAuditTagType(scope.row.auditStatus)">
                {{ scope.row.auditStatusName }}
              </el-tag>
            </template>
            <template v-else-if="col.render">
              <component :is="() => col.render?.(h, { row: scope.row })" />
            </template>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>
  </div>

  <!-- 表单弹窗：添加/修改 -->
  <RoleForm ref="formRef" @success="getList" @refresh="getList" />
  <ImportForm ref="importFormRef" @success="getList" @refresh="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import download from '@/utils/download'
import * as MaterialInfoApi from '@/api/purchaseManager/rawMaterialInfo'
import RoleForm from './RawMaterialForm.vue'
import dayjs from 'dayjs'
import RightToolbar from '@/components/RightToolbar/index.vue'
import FilterForm from '@/components/FilterForm/index.vue'
import { h } from 'vue'
import { ElButton } from 'element-plus'
import { queryDictData, queryBrand, queryModel, querySpec, queryOrigin } from '@/api/purchase'
import { sortByField } from '@/utils/common'
import router from '@/router'
const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = ref({
  pageSize: 10,
  pageNo: 1
})
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await MaterialInfoApi.getMaterialInfoPage(queryParams.value)
    list.value = data.list.map((item) => ({
      ...item,
      createTime: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm:ss') : '',
      updateTime: item.updateTime ? dayjs(item.updateTime).format('YYYY-MM-DD HH:mm:ss') : ''
    }))
    total.value = data.total
  } finally {
    loading.value = false
  }
}

// 筛选提交
const handleFilterSubmit = (formData) => {
  queryParams.value = { pageSize: 10, pageNo: 1, ...formData }
  getList()
}

// 筛选重置
const handleFilterReset = (formData) => {
  queryParams.value = { pageSize: 10, pageNo: 1, ...formData }
  getList()
}

const columns = ref([
  {
    key: 'deliveryNo',
    label: '到货单号',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    showSearch: true,
    searchType: 'input',
    searchValue: 'deliveryNo',
    minWidth: 200,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'purchaseOrderNo',
    label: '采购订单号',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    showSearch: true,
    searchType: 'input',
    searchValue: 'purchaseOrderNo',
    minWidth: 200,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'statusName',
    label: '证件录入状态',
    align: 'center',
    showOverflowTooltip: true,
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'status',
    slot: 'statusName',
    visible: true,
    options: getIntDictOptions(DICT_TYPE.PURCHASE_MATERIAL_CERTI_STATUS)
  },
  {
    key: 'auditStatusName',
    label: '审核状态',
    align: 'center',
    showOverflowTooltip: true,
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'auditStatus',
    slot: 'auditStatusName',
    visible: true,
    options: getIntDictOptions(DICT_TYPE.PURCHASE_MATERIAL_AUTH_STATUS)
  },
  {
    key: 'supplierName',
    label: '供应商名称',
    align: 'center',
    showOverflowTooltip: true,
    minWidth: 220,
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierName',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'supplierCode',
    label: '供应商编码',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'supplierCode',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'materialName',
    label: '物料名称',
    align: 'center',
    showOverflowTooltip: true,
    minWidth: 180,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialName',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'materialCode',
    label: '物料编码',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'materialCode',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'batchNum',
    label: '物料批次号',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'batchNum',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'freshTypeName',
    label: '鲜品/冻品',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'freshType',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'originTypeName',
    label: '类别',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'originType',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'manufacturerName',
    label: '生产商名称',
    align: 'center',
    showOverflowTooltip: true,
    minWidth: 220,
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerName',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'manufacturerCode',
    label: '生产商编码',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'manufacturerCode',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'brand',
    label: '品牌',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'brand',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'model',
    label: '型号',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'model',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'spec',
    label: '规格',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'spec',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'origin',
    label: '产地',
    align: 'center',
    showOverflowTooltip: true,
    sortable: 'custom',
    minWidth: 120,
    showSearch: true,
    searchType: 'select',
    searchValue: 'origin',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'creator',
    label: '创建人',
    align: 'center',
    showOverflowTooltip: true,
    minWidth: 120,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'createTime',
    label: '创建时间',
    align: 'center',
    showOverflowTooltip: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    },
    minWidth: 160,
    visible: true
  },
  {
    key: 'updater',
    label: '修改人',
    align: 'center',
    showOverflowTooltip: true,
    minWidth: 120,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'updateTime',
    label: '更新时间',
    align: 'center',
    showOverflowTooltip: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    },
    minWidth: 160,
    visible: true
  },
  {
    key: 'operation',
    label: '操作',
    width: 230,
    align: 'center',
    fixed: 'right',
    slot: true,
    visible: true,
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
      let otherBtns: ReturnType<typeof h>[] = []
      // 根据不同审批状态填充不同的操作按钮
      // switch (String(params.row.auditStatus)) {
      //   case '-1': // 未开始
      //     otherBtns = []
      //     break
      //   case '1': // 审批中
      //     otherBtns = [
      //       h(
      //         ElButton,
      //         {
      //           type: 'primary',
      //           link: true,
      //           onClick: () => handleAuth(params.row)
      //         },
      //         '审核'
      //       )
      //     ]
      //     break
      //   case '2': // 审批通过
      //     otherBtns = []
      //     break
      //   case '3': // 审批不通过
      //     otherBtns = []
      //     break
      //   default:
      //     break
      // }

      const auditStatus = String(params.row.auditStatus)
      const status = String(params.row.status)

      // 证件录入按钮展示的条件 9 ： 待录入
      // 已录入+待提交 或 待调整+审核驳回
      if (
        status === '9' ||
        (status === '10' && auditStatus === '-1') ||
        (status === '11' && auditStatus === '3')
      ) {
        otherBtns = [
          ...otherBtns,
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () =>
                router.push({ name: 'rawMaterialImport', query: { id: params.row.id } })
            },
            '证件录入'
          )
        ]
      }

      // 提交审核按钮
      if (
        (status === '10' && auditStatus === '-1') ||
        (auditStatus === '3' && params.row.submitButtonFlag)
      ) {
        otherBtns = [
          ...otherBtns,
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleApprove(params.row.id)
            },
            '提交审核'
          )
        ]
      }

      if (auditStatus === '1' && params.row.auditButtonFlag) {
        otherBtns = [
          ...otherBtns,
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleAuth(params.row)
            },
            '审核'
          )
        ]
      }
      return h('div', [...baseBtns, ...otherBtns])
    }
  }
])

const selectedColumns = ref(columns.value.filter((col) => col.visible !== false))
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible !== false)
}

const tagTypes = ['primary', 'warning', 'success', 'danger', 'info']
const statusDict = getIntDictOptions(DICT_TYPE.PURCHASE_MATERIAL_CERTI_STATUS)
const statusTagTypeMap = {}
statusDict.forEach((item, idx) => {
  statusTagTypeMap[item.value] = tagTypes[idx % tagTypes.length]
})

const authStatusDict = getIntDictOptions(DICT_TYPE.PURCHASE_MATERIAL_AUTH_STATUS)
const authStatusTagTypeMap = {}

authStatusDict.forEach((item, idx) => {
  authStatusTagTypeMap[item.value] = tagTypes[idx % tagTypes.length]
})

const getStatusTagType = (val) => {
  return statusTagTypeMap[val] || 'info'
}

const getAuditTagType = (val) => authStatusTagTypeMap[val] || 'info'

/** 初始化 **/
onMounted(() => {
  getList()
  getBrandList()
  getModelList()
  getSpecList()
  getOriginList()
  getFrozenList()
  getTypeList()
  selectedColumns.value = columns.value.filter((col) => col.visible !== false)
})

async function handleApprove(id: string) {
  try {
    await MaterialInfoApi.submitMaterial(id)
    message.success('提交审核成功')
    getList()
  } catch (error: any) {
    message.error(error.message)
  }
}

function handleAuth(row: any) {
  openForm('auth', row.id)
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await MaterialInfoApi.exportMaterialInfo(queryParams.value)
    download.excel(data, '采购入库原料证件信息列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 添加/修改操作 */
const formRef = ref()
const importFormRef = ref()
const openForm = (type: string, id?: number) => {
  if (type === 'import') {
    importFormRef.value.open(type, id)
    return
  }
  formRef.value.open(type, id)
}

// 获取品牌列表
const getBrandList = async () => {
  try {
    const res = await queryBrand({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.brand,
        value: item.brand
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'brand') {
        item.options = supplierList
      }
    })
  } catch (error) {
    console.error('获取物料列表失败:', error)
  }
}
// 获取型号列表
const getModelList = async () => {
  try {
    const res = await queryModel({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.model,
        value: item.model
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'model') {
        item.options = supplierList
      }
    })
  } catch (error) {
    console.error('获取型号列表失败:', error)
  }
}
// 获取规格列表
const getSpecList = async () => {
  try {
    const res = await querySpec({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.spec,
        value: item.spec
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'spec') {
        item.options = supplierList
      }
    })
  } catch (error) {
    console.error('获取型号列表失败:', error)
  }
}
// 获取产地列表
const getOriginList = async () => {
  try {
    const res = await queryOrigin({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.origin,
        value: item.origin
      }
    })
    columns.value?.forEach((item) => {
      if (item.key === 'origin') {
        item.options = supplierList
      }
    })
  } catch (error) {
    console.error('获取产地列表失败:', error)
  }
}

// 获取鲜冻品对应的类别列表
const getTypeList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_origin_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    columns.value?.forEach((item) => {
      if (item.key === 'originTypeName') {
        item.options = res.list
      }
    })
  } catch (error) {
    console.error('获取列表失败:', error)
  }
}
// 获取鲜冻品
const getFrozenList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_fresh_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    // 遍历列表调用获取类型列表
    // res.list.forEach(async (item) => {
    await getTypeList()
    // })
    columns.value?.forEach((item) => {
      if (item.key === 'freshTypeName') {
        item.options = res.list
      }
      // 请求对应的类别接口
    })
  } catch (error) {
    console.error('获取鲜冻品列表失败:', error)
  }
}

const handleSortChange = ({ prop, order }) => {
  if (!order) {
    // 如果没有排序，恢复原始数据
    getList()
    return
  }

  // 对数据进行排序
  list.value.sort((a, b) => {
    const aValue = a[prop] as string | number
    const bValue = b[prop] as string | number

    // 处理数字类型
    if (!isNaN(Number(aValue)) && !isNaN(Number(bValue))) {
      return order === 'ascending'
        ? Number(aValue) - Number(bValue)
        : Number(bValue) - Number(aValue)
    }

    // 处理字符串类型
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return order === 'ascending' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
    }

    // 处理日期类型
    if (prop === 'createTime' || prop === 'updateTime') {
      const dateA = new Date(aValue as string).getTime()
      const dateB = new Date(bValue as string).getTime()
      return order === 'ascending' ? dateA - dateB : dateB - dateA
    }

    return 0
  })
}
</script>

<style scoped>
.no-wrap-table th .cell,
.no-wrap-table td .cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap !important;
}

.no-wrap-table th .cell {
  padding: 10px 0;
  font-size: 15px;
  font-weight: 600;
  color: #333;
  background: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
}
</style>
