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
              v-hasPermi="['system:role:create']"
              plain
              type="primary"
              @click="openForm('create')"
            >
              <Icon class="mr-5px" icon="ep:plus" /> 新增供应商
            </el-button>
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
        :data="tableData"
        border
        fit
        :span-method="tableSpanMethod"
        @sort-change="handleSortChange"
        style="width: 100%"
        class="no-wrap-table"
      >
        <el-table-column
          v-for="column in selectedColumns"
          :key="column.key"
          :prop="column.key"
          :label="column.label"
          :align="column.align"
          :show-overflow-tooltip="column.showOverflowTooltip"
          :formatter="column.formatter"
          :sortable="column.sortable"
          :min-width="column.minWidth"
          :width="column.width"
          :fixed="column.fixed"
          resizable
        >
          <template v-if="column.key === 'expirationDate'" #default="scope">
            <span v-html="column.formatter?.(scope.row, column, scope.row.expirationDate)"></span>
          </template>
          <template v-else-if="column.slot" #default="scope">
            <template v-if="column.key === 'categoryName'">
              {{
                scope.row.categoryName == null || scope.row.categoryName === ''
                  ? '-'
                  : scope.row.categoryName
              }}
            </template>
            <template v-else-if="column.key === 'type'">
              {{ scope.row.type === '1' ? '长期' : scope.row.type === '2' ? '短期' : '-' }}
            </template>
            <template v-else-if="column.key === 'propertyName'">
              {{
                scope.row.propertyName == null || scope.row.propertyName === ''
                  ? '-'
                  : scope.row.propertyName
              }}
            </template>
            <template v-else-if="column.key === 'isActive'">
              <el-tag :type="scope.row.isActive === '1' ? 'success' : 'danger'">
                {{ scope.row.isActive === '1' ? '启用' : '停用' }}
              </el-tag>
            </template>
            <template v-else-if="column.key === 'contact' && column.slot === 'contact'">
              {{
                scope.row.contact.contactName == null || scope.row.contact.contactName === ''
                  ? '-'
                  : scope.row.contact.contactName
              }}
            </template>
            <template v-else-if="column.key === 'contact' && column.slot === 'phone'">
              {{
                scope.row.contact.phone == null || scope.row.contact.phone === ''
                  ? '-'
                  : scope.row.contact.phone
              }}
            </template>
            <template v-else-if="column.key === 'contact' && column.slot === 'mobilePhone'">
              {{
                scope.row.contact.mobilePhone == null || scope.row.contact.mobilePhone === ''
                  ? '-'
                  : scope.row.contact.mobilePhone
              }}
            </template>
            <template v-else-if="column.key === 'contact' && column.slot === 'description'">
              {{
                scope.row.contact.description == null || scope.row.contact.description === ''
                  ? '-'
                  : scope.row.contact.description
              }}
            </template>
            <template v-else-if="column.key === 'operation'">
              <el-button link type="primary" @click="openForm('detail', scope.row.id)">
                详情
              </el-button>
              <el-button
                v-hasPermi="['system:role:update']"
                link
                type="primary"
                @click="openForm('update', scope.row.id)"
              >
                编辑
              </el-button>
              <el-button
                v-hasPermi="['system:role:delete']"
                link
                type="danger"
                @click="handleDelete(scope.row.id)"
              >
                删除
              </el-button>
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
  <SupplierForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import download from '@/utils/download'
import * as SupplierApi from '@/api/purchaseManager/supplier'
import SupplierForm from './SupplierForm.vue'
import dayjs from 'dayjs'
import RightToolbar from '@/components/RightToolbar/index.vue'
import FilterForm from '@/components/FilterForm/index.vue'
import { ElButton } from 'element-plus'

defineOptions({ name: 'SupplierManager' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const queryParams = ref({
  pageNo: 1,
  pageSize: 10,
  code: '',
  name: '',
  type: '',
  category: [],
  isActive: '',
  contactName: '',
  phone: '',
  mobilePhone: '',
  orderByColumn: '', // 排序字段
  isAsc: '', // 排序方式
  property: '',
  originName: ''
})
const exportLoading = ref(false) // 导出的加载中

interface ContactInfo {
  contactName: string
  phone: string
  mobilePhone: string
  description: string
}

interface ListItem {
  id: number
  name: string
  code: string
  categoryName: string
  propertyName: string
  originName: string
  isActive: string
  type: string
  expirationDate: string
  memo: string
  contacts: ContactInfo[]
  description: string
  freshType: string | null
  originType: string | null
  taxPrice: number | null
  taxRate: number | null
  createBy: string
  createTime: string
  updateBy: string
  updateTime: string
  inboundConfigName: string
}

interface RowData extends ListItem {
  contact: ContactInfo
  contactIndex: number
  contactCount: number
}

const tableData = ref<RowData[]>([])

// 定义表格列的类型
interface TableColumn {
  key: string
  label: string
  align: string
  minWidth: number
  slot?: string
  formatter?: (row: any, column: any, cellValue: any) => string
  width?: number
  fixed?: string
  showOverflowTooltip?: boolean
  visible: boolean
  sortable?: boolean | 'custom'
  showSearch?: boolean
  searchType?: string
  searchValue?: string
  options?: any[]
  render?: (h: any, params: any) => any
}

const columns = ref<TableColumn[]>([
  {
    key: 'code',
    label: '供应商编码',
    align: 'center',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'code',
    visible: true
  },
  {
    key: 'name',
    label: '供应商名称',
    align: 'center',
    minWidth: 220,
    showSearch: true,
    searchType: 'input',
    searchValue: 'name',
    visible: true
  },
  {
    key: 'originName',
    label: '曾用名',
    align: 'center',
    minWidth: 220,
    showSearch: true,
    searchType: 'input',
    searchValue: 'originName',
    visible: true
  },
  {
    key: 'categoryName',
    label: '所属分类',
    align: 'center',
    minWidth: 120,
    slot: 'categoryName',
    showSearch: true,
    searchType: 'select',
    searchValue: 'category',
    visible: true,
    options: getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_CATEGORY)
  },
  {
    key: 'propertyName',
    label: '类别',
    align: 'center',
    minWidth: 120,
    slot: 'propertyName',
    showSearch: true,
    searchType: 'select',
    searchValue: 'property',
    visible: true,
    options: getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_CLASSIFICATION)
  },
  {
    key: 'type',
    label: '合作周期',
    align: 'center',
    minWidth: 120,
    slot: 'type',
    showSearch: true,
    searchType: 'select',
    searchValue: 'type',
    visible: true,
    options: getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_TYPE)
  },
  {
    key: 'isActive',
    label: '启用状态',
    align: 'center',
    minWidth: 100,
    slot: 'isActive',
    showSearch: true,
    searchType: 'select',
    searchValue: 'isActive',
    visible: true,
    options: getIntDictOptions(DICT_TYPE.PURCHASE_SUPPLIER_ACTIVE)
  },
  {
    key: 'inboundConfigName',
    label: '入库配置',
    align: 'center',
    minWidth: 220,
    visible: true
  },
  {
    key: 'expirationDate',
    label: '证件有效期（临近证件）',
    align: 'center',
    minWidth: 220,
    visible: true,
    sortable: 'custom',
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      const now = dayjs().startOf('day') // 设置为当天的00:00:00
      const expire = dayjs(cellValue)
      if (expire.isValid() && expire.isBefore(now)) {
        return `<span style='color: var(--el-color-danger);'>${expire.format('YYYY-MM-DD')}</span>`
      }
      return expire.format('YYYY-MM-DD')
    }
  },
  {
    key: 'contact',
    label: '联系人',
    align: 'center',
    minWidth: 100,
    slot: 'contact',
    showSearch: true,
    searchType: 'input',
    searchValue: 'contactName',
    visible: true
  },
  {
    key: 'contact',
    label: '座机号码',
    align: 'center',
    minWidth: 120,
    slot: 'phone',
    showSearch: true,
    searchType: 'input',
    searchValue: 'phone',
    visible: true
  },
  {
    key: 'contact',
    label: '手机号码',
    align: 'center',
    minWidth: 120,
    slot: 'mobilePhone',
    showSearch: true,
    searchType: 'input',
    searchValue: 'mobilePhone',
    visible: true
  },
  {
    key: 'memo',
    label: '备注',
    align: 'center',
    minWidth: 120,
    visible: true
  },
  {
    key: 'updateBy',
    label: '修改人',
    align: 'center',
    minWidth: 120,
    visible: true
  },
  {
    key: 'createBy',
    label: '创建人',
    align: 'center',
    minWidth: 120,
    visible: true
  },

  {
    key: 'updateTime',
    label: '修改时间',
    align: 'center',
    minWidth: 160,
    visible: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'createTime',
    label: '创建时间',
    align: 'center',
    minWidth: 160,
    visible: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'operation',
    label: '操作',
    align: 'center',
    minWidth: 230,
    width: 230,
    fixed: 'right',
    slot: 'operation',
    visible: true
  }
])

// 自动为所有没有formatter的列加上通用formatter，空值显示'-'
columns.value.forEach((col) => {
  if (!col.formatter) {
    col.formatter = (_row, _column, cellValue) =>
      cellValue == null || cellValue === '' ? '-' : cellValue
  }
})

const route = useRoute()
const router = useRouter()

// 监听路由参数，自动弹窗
const openDialogIfNeeded = () => {
  const id = route.query.id
  if (id) {
    openForm('detail', Number(id))
    const { supplierCode, ...rest } = route.query
    router.replace({ query: rest })
  }
}

onMounted(openDialogIfNeeded)
watch(() => route.query.supplierCode, openDialogIfNeeded)

const selectedColumns = ref<TableColumn[]>(columns.value.filter((col) => col.visible !== false))

const handleUpdateColumns = (newColumns: TableColumn[]) => {
  selectedColumns.value = newColumns.filter((col) => col.visible !== false)
}

/** 查询角色列表 */
const getList = async () => {
  loading.value = true
  try {
    // 处理多选分类为后端可识别格式
    const params = {
      ...queryParams.value,
      category: Array.isArray(queryParams.value.category)
        ? queryParams.value.category.join(',')
        : queryParams.value.category,
      property: Array.isArray(queryParams.value.property)
        ? queryParams.value.property.join(',')
        : queryParams.value.property
    }
    const data = await SupplierApi.getSupplierPage(params)
    const mergedData = new Map<string, ListItem>()

    data.list.forEach((item: any) => {
      const contactInfo: ContactInfo = {
        contactName: item.contactName,
        phone: item.phone,
        mobilePhone: item.mobilePhone,
        description: item.description
      }
      if (mergedData.has(item.code)) {
        const existing = mergedData.get(item.code)!
        existing.contacts.push(contactInfo)
      } else {
        mergedData.set(item.code, {
          id: item.id,
          name: item.name,
          propertyName: item.propertyName,
          originName: item.originName,
          code: item.code,
          categoryName: item.categoryName,
          isActive: item.isActive,
          type: item.type,
          memo: item.memo,
          contacts: [contactInfo],
          description: item.description,
          freshType: item.freshType,
          originType: item.originType,
          taxPrice: item.taxPrice,
          taxRate: item.taxRate,
          expirationDate: item.expirationDate,
          createBy: item.creator || item.createBy,
          createTime: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm:ss') : '',
          updateBy: item.updater || item.updateBy,
          updateTime: item.updateTime ? dayjs(item.updateTime).format('YYYY-MM-DD HH:mm:ss') : '',
          inboundConfigName: item.inboundConfigName
        })
      }
    })

    // 拆分为每个联系人一行
    const rows: RowData[] = []
    mergedData.forEach((supplier) => {
      // category 可能是字符串（如'3,4'），转成数组
      // const category =
      //   typeof supplier.category === 'string'
      //     ? supplier.category.split(',').filter(Boolean)
      //     : supplier.category
      // const propertyName =
      //   typeof supplier.propertyName === 'string'
      //     ? supplier.propertyName.split(',').filter(Boolean)
      //     : supplier.propertyName

      supplier.contacts.forEach((contact, idx) => {
        rows.push({
          ...supplier,
          // category: category || [], // Ensure category is always an array
          // propertyName: propertyName || [],
          contact,
          contactIndex: idx,
          contactCount: supplier.contacts.length
        })
      })
    })
    tableData.value = rows
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const tableSpanMethod = ({ row, column }) => {
  const notMergeFields = ['contact', 'phone', 'mobilePhone']
  if (!notMergeFields.includes(column.rawColumnKey)) {
    if (row.contactIndex === 0) {
      return {
        rowspan: row.contactCount,
        colspan: 1
      }
    } else {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
  }
}

/** 筛选提交 */
const handleFilterSubmit = (formData) => {
  queryParams.value = { pageSize: 10, pageNo: 1, ...formData }
  getList()
}

/** 筛选重置 */
const handleFilterReset = (formData) => {
  queryParams.value = { pageSize: 10, pageNo: 1, ...formData }
  getList()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前供应商?')
    // 发起删除
    await SupplierApi.deleteSupplier(id)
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
    const data = await SupplierApi.exportSupplier(queryParams.value)
    download.excel(data, '供应商列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 排序变化 */
const handleSortChange = (column: any) => {
  if (!column.order) {
    getList()
    return
  }

  const sortedData = [...tableData.value].sort((a, b) => {
    const aValue = a.expirationDate || ''
    const bValue = b.expirationDate || ''
    return column.order === 'ascending'
      ? aValue.localeCompare(bValue)
      : bValue.localeCompare(aValue)
  })

  tableData.value = sortedData
}

/** 初始化 **/
onMounted(() => {
  getList()
  selectedColumns.value = columns.value.filter((col) => col.visible !== false)
})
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
