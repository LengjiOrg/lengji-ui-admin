<template>
  <Dialog v-model="dialogVisible" title="数据导入" width="400">
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      :action="importUrl"
      :auto-upload="false"
      :disabled="formLoading"
      :headers="uploadHeaders"
      :limit="1"
      :on-error="submitFormError"
      :on-exceed="handleExceed"
      :on-success="submitFormSuccess"
      accept=".xlsx, .xls"
      drag
    >
      <Icon icon="ep:upload" />
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      <template #tip>
        <div class="el-upload__tip text-center">
          <!-- <div class="el-upload__tip">
            <el-checkbox v-model="updateSupport" />
            是否更新已经存在的用户数据
          </div> -->
          <span>仅允许导入 xls、xlsx 格式文件。</span>
          <div class="tips">数据导入成功后，将清空导入前的数据</div>
          <!-- <el-link
            :underline="false"
            style="font-size: 12px; vertical-align: baseline"
            type="primary"
            @click="importTemplate"
          >
            下载模板
          </el-link> -->
        </div>
      </template>
    </el-upload>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <!-- 错误信息弹窗 -->
  <Dialog v-model="errorDialogVisible" title="错误信息" width="400">
    <div v-html="formattedErrorMessages" class="error-text"></div>
    <template #footer>
      <el-button type="primary" @click="errorDialogVisible = false">确 定</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as UserApi from '@/api/system/user'
import { getAccessToken, getTenantId } from '@/utils/auth'
import download from '@/utils/download'

defineOptions({ name: 'SystemUserImportForm' })

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const errorDialogVisible = ref(false) // 错误信息弹窗的是否展示
const formattedErrorMessages = ref('') // 格式化后的错误信息

const formLoading = ref(false) // 表单的加载中
const uploadRef = ref()
const importUrl =
  import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL + '/pss/delivery-plan-detail/import-excel'
const uploadHeaders = ref() // 上传 Header 头
const fileList = ref([]) // 文件列表
const updateSupport = ref(0) // 是否更新已经存在的用户数据

/** 打开弹窗 */
const open = () => {
  dialogVisible.value = true
  updateSupport.value = 0
  fileList.value = []
  resetForm()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const submitForm = async () => {
  if (fileList.value.length == 0) {
    message.error('请上传文件')
    return
  }
  // 提交请求
  uploadHeaders.value = {
    Authorization: 'Bearer ' + getAccessToken(),
    'tenant-id': getTenantId()
  }
  formLoading.value = true
  uploadRef.value!.submit()
}

/** 文件上传成功 */
const emits = defineEmits(['success'])
const submitFormSuccess = async (response: any) => {
  if (response.code == 1024033006) {
    // const errMsg = response.msg ? JSON.parse(response.msg) : ''

    // const errMsg = ['123','232']
    // console.log('errMsg',errMsg);
    // const formattedErrMsg = errMsg.join('<br>')
    // await message.delConfirm(formattedErrMsg)

    let errMsg = []
    try {
      errMsg = response.msg ? JSON.parse(response.msg) : ['未知错误']
    } catch (e) {
      errMsg = [response.msg || '解析错误信息失败']
    }
    const formattedErrMsg = []
    errMsg.forEach((item) => {
      const msg = `门店编码为${item.storeCode}的【配送类别】错误`
      formattedErrMsg.push(msg)
    })
    formattedErrorMessages.value = formattedErrMsg.join('<br>')
    errorDialogVisible.value = true // 显示错误信息弹窗
    // message.error(response.msg)
    formLoading.value = false
    return
  } else if (response.code != 0) {
    message.error(response.msg)
    return
  }
  formLoading.value = false
  dialogVisible.value = false
  // 发送操作成功的事件
  emits('success', response?.data)
}

/** 上传错误提示 */
const submitFormError = (): void => {
  message.error('上传失败，请您重新上传！')
  formLoading.value = false
}

/** 重置表单 */
const resetForm = async (): Promise<void> => {
  // 重置上传状态和文件
  formLoading.value = false
  await nextTick()
  uploadRef.value?.clearFiles()
}

/** 文件数超出提示 */
const handleExceed = (): void => {
  message.error('最多只能上传一个文件！')
}

/** 下载模板操作 */
const importTemplate = async () => {
  const res = await UserApi.importUserTemplate()
  download.excel(res, '用户导入模版.xls')
}
</script>
<style scoped>
.tips {
  padding-top: 5px;
  color: var(--el-color-danger);
}
.error-text {
  max-height: 400px;
  overflow: auto;
  color: var(--el-color-danger);
}
</style>