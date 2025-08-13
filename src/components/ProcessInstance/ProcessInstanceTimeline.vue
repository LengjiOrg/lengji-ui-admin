<!-- 审批详情的右侧：审批流 -->
<template>
  <div class="horizontal-timeline">
    <div class="timeline-items">
      <div class="timeline-item" v-for="(activity, index) in activityNodes" :key="index">
        <!-- 时间线点 -->
        <div class="dot">
          <img class="w-full h-full" :src="getApprovalNodeImg(activity.nodeType)" alt="" />
          <div
            v-if="showStatusIcon"
            class="status-icon"
            :style="{ backgroundColor: getApprovalNodeColor(activity.status) }"
          >
            <el-icon :size="11" color="#fff">
              <component :is="getApprovalNodeIcon(activity.status, activity.nodeType)" />
            </el-icon>
          </div>
        </div>
        <!-- 节点内容 -->
        <div class="content" :id="`activity-task-${activity.id}-${index}`">
          <div class="font-bold">{{ activity.name }}</div>
          <div
            v-if="[TaskStatusEnum.APPROVE, TaskStatusEnum.REJECT].includes(activity.status)"
            class="text-#a5a5a5 text-13px mt-1"
          >
            {{ getApprovalNodeTime(activity) }}
          </div>

          <div v-if="activity.nodeType === NodeType.CHILD_PROCESS_NODE">
            <el-button type="primary" plain size="small" @click="handleChildProcess(activity)">
              查看子流程
            </el-button>
          </div>
          <!-- 需要自定义选择审批人 -->
          <div
            class="flex flex-wrap gap2 items-center"
            v-if="
              isEmpty(activity.tasks) &&
              isEmpty(activity.candidateUsers) &&
              (CandidateStrategy.START_USER_SELECT === activity.candidateStrategy ||
                CandidateStrategy.APPROVE_USER_SELECT === activity.candidateStrategy)
            "
          >
            <!--  && activity.nodeType === NodeType.USER_TASK_NODE -->

            <el-tooltip content="添加用户" placement="left">
              <el-button
                class="!px-6px"
                @click="handleSelectUser(activity.id, customApproveUsers[activity.id])"
              >
                <img class="w-18px text-#ccc" src="@/assets/svgs/bpm/add-user.svg" alt="" />
              </el-button>
            </el-tooltip>
            <div
              v-for="(user, idx1) in customApproveUsers[activity.id]"
              :key="idx1"
              class="bg-gray-100 h-35px rounded-3xl flex items-center pr-8px dark:color-gray-600 position-relative"
            >
              <el-avatar class="!m-5px" :size="28" v-if="user.avatar" :src="user.avatar" />
              <el-avatar class="!m-5px" :size="28" v-else>
                {{ user.nickname.substring(0, 1) }}
              </el-avatar>
              {{ user.nickname }}
            </div>
          </div>
          <div v-else class="flex items-center flex-wrap mt-1 gap2">
            <!-- 情况一：遍历每个审批节点下的【进行中】task 任务 -->
            <div v-for="(task, idx) in activity.tasks" :key="idx" class="flex flex-col pr-2 gap2">
              <div
                class="position-relative flex flex-wrap gap2"
                v-if="task.assigneeUser || task.ownerUser"
              >
                <!-- 信息：头像昵称 -->
                <div
                  class="bg-gray-100 h-35px rounded-3xl flex items-center pr-8px dark:color-gray-600 position-relative"
                >
                  <template v-if="task.assigneeUser?.avatar || task.assigneeUser?.nickname">
                    <el-avatar
                      class="!m-5px"
                      :size="28"
                      v-if="task.assigneeUser?.avatar"
                      :src="task.assigneeUser?.avatar"
                    />
                    <el-avatar class="!m-5px" :size="28" v-else>
                      {{ task.assigneeUser?.nickname.substring(0, 1) }}
                    </el-avatar>
                    {{ task.assigneeUser?.nickname }}
                  </template>
                  <template v-else-if="task.ownerUser?.avatar || task.ownerUser?.nickname">
                    <el-avatar
                      class="!m-5px"
                      :size="28"
                      v-if="task.ownerUser?.avatar"
                      :src="task.ownerUser?.avatar"
                    />
                    <el-avatar class="!m-5px" :size="28" v-else>
                      {{ task.ownerUser?.nickname.substring(0, 1) }}
                    </el-avatar>
                    {{ task.ownerUser?.nickname }}
                  </template>

                  <!-- 信息：任务 ICON -->
                  <div
                    v-if="showStatusIcon && onlyStatusIconShow.includes(task.status)"
                    class="position-absolute top-19px left-23px rounded-full flex items-center p-1px border-2 border-white border-solid"
                    :style="{ backgroundColor: statusIconMap2[task.status]?.color }"
                  >
                    <Icon :size="11" :icon="statusIconMap2[task.status]?.icon" color="#FFFFFF" />
                  </div>
                </div>
              </div>

              <teleport defer :to="`#activity-task-${activity.id}-${index}`">
                <div
                  v-if="
                    task.reason &&
                    [NodeType.USER_TASK_NODE, NodeType.END_EVENT_NODE].includes(activity.nodeType)
                  "
                  class="text-#a5a5a5 text-13px mt-1 w-full bg-#f8f8fa p2 rounded-md"
                >
                  <!-- TODO lesan：这里如果是办理，需要是办理意见 -->
                  审批备注：{{ task.reason }}
                </div>
                <div
                  v-if="task.signPicUrl && activity.nodeType === NodeType.USER_TASK_NODE"
                  class="text-#a5a5a5 text-13px mt-1 w-full bg-#f8f8fa p2 rounded-md"
                >
                  签名：
                  <el-image
                    class="w-90px h-40px ml-5px"
                    :src="task.signPicUrl"
                    :preview-src-list="[task.signPicUrl]"
                  />
                </div>
              </teleport>
            </div>
            <!-- 情况二：遍历每个审批节点下的【候选的】task 任务。例如说，1）依次审批，2）未来的审批任务等 -->
            <div
              v-for="(user, idx1) in activity.candidateUsers"
              :key="idx1"
              class="bg-gray-100 h-35px rounded-3xl flex items-center pr-8px dark:color-gray-600 position-relative"
            >
              <el-avatar class="!m-5px" :size="28" v-if="user.avatar" :src="user.avatar" />
              <el-avatar class="!m-5px" :size="28" v-else>
                {{ user.nickname.substring(0, 1) }}
              </el-avatar>
              {{ user.nickname }}

              <!-- 信息：任务 ICON -->
              <div
                v-if="showStatusIcon"
                class="position-absolute top-20px left-24px rounded-full flex items-center p-1px border-2 border-white border-solid"
                :style="{ backgroundColor: statusIconMap2['-1']?.color }"
              >
                <Icon :size="11" :icon="statusIconMap2['-1']?.icon" color="#FFFFFF" />
              </div>
            </div>
          </div>
        </div>
        <!-- 横线，最后一个不显示 -->
        <div v-if="index < activityNodes.length - 1" class="line"></div>
      </div>
    </div>
  </div>

  <!-- 用户选择弹窗 -->
  <UserSelectForm ref="userSelectFormRef" @confirm="handleUserSelectConfirm" />
</template>

<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import { TaskStatusEnum } from '@/api/bpm/task'
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts'
import { isEmpty } from '@/utils/is'
import { Check, Close, Loading, Clock, Minus, Delete } from '@element-plus/icons-vue'
import starterSvg from '@/assets/svgs/bpm/starter.svg'
import auditorSvg from '@/assets/svgs/bpm/auditor.svg'
import copySvg from '@/assets/svgs/bpm/copy.svg'
import conditionSvg from '@/assets/svgs/bpm/condition.svg'
import parallelSvg from '@/assets/svgs/bpm/parallel.svg'
import finishSvg from '@/assets/svgs/bpm/finish.svg'
import transactorSvg from '@/assets/svgs/bpm/transactor.svg'
import childProcessSvg from '@/assets/svgs/bpm/child-process.svg'

defineOptions({ name: 'BpmProcessInstanceTimeline' })
withDefaults(
  defineProps<{
    activityNodes: ProcessInstanceApi.ApprovalNodeInfo[] // 审批节点信息
    showStatusIcon?: boolean // 是否显示头像右下角状态图标
  }>(),
  {
    showStatusIcon: true // 默认值为 true
  }
)
const { push } = useRouter() // 路由

// 审批节点
const statusIconMap2 = {
  // 未开始
  '-1': { color: '#909398', icon: 'ep-clock' },
  // 待审批
  '0': { color: '#00b32a', icon: 'ep:loading' },
  // 审批中
  '1': { color: '#448ef7', icon: 'ep:loading' },
  // 审批通过
  '2': { color: '#00b32a', icon: 'ep:circle-check-filled' },
  // 审批不通过
  '3': { color: '#f46b6c', icon: 'fa-solid:times-circle' },
  // 取消
  '4': { color: '#cccccc', icon: 'ep:delete-filled' },
  // 退回
  '5': { color: '#f46b6c', icon: 'ep:remove-filled' },
  // 委派中
  '6': { color: '#448ef7', icon: 'ep:loading' },
  // 审批通过中
  '7': { color: '#00b32a', icon: 'ep:circle-check-filled' }
}

const statusIconMap = {
  // 审批未开始
  '-1': { color: '#909398', icon: Clock },
  '0': { color: '#00b32a', icon: Clock },
  // 审批中
  '1': { color: '#448ef7', icon: Loading },
  // 审批通过
  '2': { color: '#00b32a', icon: Check },
  // 审批不通过
  '3': { color: '#f46b6c', icon: Close },
  // 已取消
  '4': { color: '#cccccc', icon: Delete },
  // 退回
  '5': { color: '#f46b6c', icon: Minus },
  // 委派中
  '6': { color: '#448ef7', icon: Loading },
  // 审批通过中
  '7': { color: '#00b32a', icon: Check }
}

const nodeTypeSvgMap = {
  // 结束节点
  [NodeType.END_EVENT_NODE]: { color: '#909398', svg: finishSvg },
  // 发起人节点
  [NodeType.START_USER_NODE]: { color: '#909398', svg: starterSvg },
  // 审批人节点
  [NodeType.USER_TASK_NODE]: { color: '#ff943e', svg: auditorSvg },
  // 办理人节点
  [NodeType.TRANSACTOR_NODE]: { color: '#ff943e', svg: transactorSvg },
  // 抄送人节点
  [NodeType.COPY_TASK_NODE]: { color: '#3296fb', svg: copySvg },
  // 条件分支节点
  [NodeType.CONDITION_NODE]: { color: '#14bb83', svg: conditionSvg },
  // 并行分支节点
  [NodeType.PARALLEL_BRANCH_NODE]: { color: '#14bb83', svg: parallelSvg },
  // 子流程节点
  [NodeType.CHILD_PROCESS_NODE]: { color: '#14bb83', svg: childProcessSvg }
}

// 只有只有状态是 -1、0、1 才展示头像右小角状态小icon
const onlyStatusIconShow = [-1, 0, 1]

// timeline时间线上icon图标
const getApprovalNodeImg = (nodeType: NodeType) => {
  return nodeTypeSvgMap[nodeType]?.svg
}

const getApprovalNodeIcon = (taskStatus: number, nodeType: NodeType) => {
  if (taskStatus == TaskStatusEnum.NOT_START) {
    return statusIconMap[taskStatus]?.icon
  }

  if (
    nodeType === NodeType.START_USER_NODE ||
    nodeType === NodeType.USER_TASK_NODE ||
    nodeType === NodeType.TRANSACTOR_NODE ||
    nodeType === NodeType.CHILD_PROCESS_NODE ||
    nodeType === NodeType.END_EVENT_NODE
  ) {
    return statusIconMap[taskStatus]?.icon
  }
}

const getApprovalNodeColor = (taskStatus: number) => {
  return statusIconMap[taskStatus]?.color
}

const getApprovalNodeTime = (node: ProcessInstanceApi.ApprovalNodeInfo) => {
  if (node.nodeType === NodeType.START_USER_NODE && node.startTime) {
    return `${formatDate(node.startTime)}`
  }
  if (node.endTime) {
    return `${formatDate(node.endTime)}`
  }
  if (node.startTime) {
    return `${formatDate(node.startTime)}`
  }
}

// 选择自定义审批人
const userSelectFormRef = ref()
const handleSelectUser = (activityId, selectedList) => {
  userSelectFormRef.value.open(activityId, selectedList)
}
const emit = defineEmits<{
  selectUserConfirm: [id: any, userList: any[]]
}>()
const customApproveUsers: any = ref({}) // key：activityId，value：用户列表
// 选择完成
const handleUserSelectConfirm = (activityId: string, userList: any[]) => {
  customApproveUsers.value[activityId] = userList || []
  emit('selectUserConfirm', activityId, userList)
}

/** 跳转子流程 */
const handleChildProcess = (activity: any) => {
  // TODO @lesan：貌似跳不过去？！
  push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: activity.processInstanceId
    }
  })
}
</script>

<style scoped>
.horizontal-timeline {
  padding: 20px 0;
  overflow-x: auto;
}

.timeline-items {
  display: flex;
  align-items: center;
}

.timeline-item {
  position: relative;
  display: flex;
  align-items: center;
}

.dot {
  position: relative;
  z-index: 1;
  display: flex;
  width: 30px;
  height: 30px;
  background: #3f73f7;
  border: 2px solid #dedede;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
}

.status-icon {
  position: absolute;
  right: -4px;
  bottom: -4px;
  display: flex;
  width: 16px;
  height: 16px;
  border: 2px solid #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
}

.line {
  width: 60px;
  height: 2px;
  margin: 0 8px;
  background: #dedede;
  align-self: center;
}

.content {
  display: flex;
  min-width: 120px;
  margin: 0 8px;
  text-align: center;
  flex-direction: column;
  align-items: center;
}
</style>
