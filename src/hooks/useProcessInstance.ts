import { ref } from 'vue'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as UserApi from '@/api/system/user'
import { useMessage } from '@/hooks/web/useMessage'
import { BpmModelFormType } from '@/utils/constants'
import type { ApiAttrs } from '@form-create/element-ui/types/config'
import { setConfAndFields2 } from '@/utils/formCreate'
import { FieldPermissionType } from '@/components/SimpleProcessDesignerV2/src/consts'
import { registerComponent } from '@/utils/routerHelper'

/**
 * 流程实例管理 Hook
 * 用于处理流程审批相关的状态管理和操作
 * @returns 流程实例相关的状态和方法
 */
export const useProcessInstance = () => {
  const message = useMessage()

  // ========== 流程实例相关状态 ==========
  const processInstanceLoading = ref(false) // 流程实例的加载状态
  const processInstance = ref<any>({}) // 流程实例信息
  const processDefinition = ref<any>({}) // 流程定义信息
  const operationButtonRef = ref() // 操作按钮组件引用
  const activityNodes = ref([]) // 当前审批节点信息
  const userOptions = ref<UserApi.UserVO[]>([]) // 用户列表选项
  const histortyActivityNodesArr = ref<any>([]) // 历史审批节点信息数组

  // ========== 表单相关状态 ==========
  const fApi = ref<ApiAttrs>() // form-create 的 API 实例
  const detailForm = ref({
    rule: [], // 表单规则配置
    option: {}, // 表单选项配置
    value: {} // 表单数据值
  }) // 流程实例的表单详情
  const writableFields: string[] = [] // 表单中可以编辑的字段列表

  // ========== 业务表单组件 ==========
  const BusinessFormComponent = ref<any>(null) // 异步加载的业务表单组件

  /**
   * 获取审批详情
   * 根据流程实例ID获取完整的审批信息，包括流程定义、表单配置、审批节点等
   * @param id 流程实例ID
   */
  const getApprovalDetail = async (id: string) => {
    processInstanceLoading.value = true
    try {
      const param = {
        processInstanceId: id
      }
      const data = await ProcessInstanceApi.getApprovalDetail(param)

      // 验证返回数据
      if (!data) {
        message.error('查询不到审批详情信息！')
        return
      }
      if (!data.processDefinition || !data.processInstance) {
        message.error('查询不到流程信息！')
        return
      }

      // 设置流程实例和定义信息
      processInstance.value = data.processInstance
      processDefinition.value = data.processDefinition

      // 根据表单类型处理表单配置
      if (processDefinition.value.formType === BpmModelFormType.NORMAL) {
        // 普通表单类型：使用 form-create 渲染
        const formFieldsPermission = data.formFieldsPermission // 获取表单字段权限

        // 清空可编辑字段列表
        writableFields.splice(0)

        if (detailForm.value.rule?.length > 0) {
          // 如果已有表单规则，避免刷新时 form-create 显示不了
          detailForm.value.value = processInstance.value.formVariables
        } else {
          // 初始化表单配置和字段
          setConfAndFields2(
            detailForm,
            processDefinition.value.formConf,
            processDefinition.value.formFields,
            processInstance.value.formVariables
          )
        }

        // 在下一个 tick 中设置表单状态
        nextTick().then(() => {
          fApi.value?.btn.show(false) // 隐藏提交按钮
          fApi.value?.resetBtn.show(false) // 隐藏重置按钮
          //@ts-ignore
          fApi.value?.disabled(true) // 禁用整个表单

          // 根据权限设置表单字段状态
          if (formFieldsPermission) {
            Object.keys(data.formFieldsPermission).forEach((item) => {
              setFieldPermission(item, formFieldsPermission[item])
            })
          }
        })
      } else {
        // 自定义表单类型：动态加载业务组件
        // 注意：data.processDefinition.formCustomViewPath 是组件的全路径，例如：/crm/contract/detail/index.vue
        BusinessFormComponent.value = registerComponent(data.processDefinition.formCustomViewPath)
      }

      // 设置审批节点信息，用于显示 Timeline
      activityNodes.value = data.activityNodes

      // 加载待办任务信息，用于显示操作按钮
      operationButtonRef.value?.loadTodoTask(data.todoTask)
    } finally {
      processInstanceLoading.value = false
    }
  }

  /**
   * 获取历史审批详情
   * 用于获取历史流程实例的审批节点信息，支持多流程实例的历史记录
   * @param id 历史流程实例ID
   */
  const getHistoryApprovalDetail = async (id: string) => {
    try {
      const param = {
        processInstanceId: id
      }
      const data = await ProcessInstanceApi.getApprovalDetail(param)

      // 验证返回数据
      if (!data) {
        message.error('查询不到审批详情信息！')
        return
      }
      if (!data.processDefinition || !data.processInstance) {
        message.error('查询不到流程信息！')
        return
      }

      // 将历史审批节点添加到数组中，并按开始时间排序
      histortyActivityNodesArr.value = [...histortyActivityNodesArr.value, data.activityNodes].sort(
        (a, b) => a[0].startTime - b[0].startTime
      )
    } finally {
      processInstanceLoading.value = false
    }
  }

  /**
   * 设置表单字段权限
   * 根据权限类型设置字段的显示、编辑、隐藏状态
   * @param field 字段名称
   * @param permission 权限类型：READ(只读)、WRITE(可写)、NONE(隐藏)
   */
  const setFieldPermission = (field: string, permission: string) => {
    if (permission === FieldPermissionType.READ) {
      // 只读权限：禁用字段
      //@ts-ignore
      fApi.value?.disabled(true, field)
    }
    if (permission === FieldPermissionType.WRITE) {
      // 可写权限：启用字段并添加到可编辑字段列表
      //@ts-ignore
      fApi.value?.disabled(false, field)
      writableFields.push(field)
    }
    if (permission === FieldPermissionType.NONE) {
      // 无权限：隐藏字段
      //@ts-ignore
      fApi.value?.hidden(true, field)
    }
  }

  /**
   * 初始化用户列表
   * 获取所有用户信息，用于审批人选择等场景
   */
  const initUserOptions = async () => {
    const users = await UserApi.getSimpleUserList()
    userOptions.value = users as UserApi.UserVO[]
  }

  /**
   * 重置历史审批详情
   * 清空历史审批节点数组
   */
  const resetHistoryApprovalDetail = () => {
    histortyActivityNodesArr.value = []
  }

  // 返回所有状态和方法
  return {
    // 状态
    processInstanceLoading,
    processInstance,
    processDefinition,
    operationButtonRef,
    activityNodes,
    userOptions,
    fApi,
    writableFields,
    detailForm,
    BusinessFormComponent,

    // 方法
    getApprovalDetail,
    initUserOptions,
    histortyActivityNodesArr,
    getHistoryApprovalDetail,
    resetHistoryApprovalDetail
  }
}
