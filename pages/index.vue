<template>
	<div class="index-content flex min-h-0 flex-1 flex-col overflow-auto">
	<ElForm
		size="small"
		label-position="top"
		:model="mainStore.config"
	>
		<ElFormItem
			label="服务器"
			prop="serverUrl"
			class="full-label"
		>
			<template #label>
				<div class="header-status-row flex flex-wrap items-center gap-[0_5px]">
					<div
						v-if="!mainStore.multiNetworkMode"
						class="server-label"
					>
						服务器
					</div>
<div
						v-if="mainStore.multiNetworkMode"
						class="network-inline"
					>
						<ElSelect
							:model-value="activeNetworkId"
							size="small"
							placeholder="网络"
							@change="selectNetwork"
						>
							<ElOption
								v-for="profile in mainStore.networkProfiles"
								:key="profile.id"
								:label="profile.name"
								:value="profile.id"
							>
								<div class="flex items-center gap-[4px]">
									<span>{{ profile.name }}</span>
									<ElTag
										size="small"
										:type="networkRuntimes[profile.id]?.status === 'running' ? 'success' : 'info'"
									>
										{{ networkRuntimes[profile.id]?.status === "running" ? "运行中" : "已停止" }}
									</ElTag>
								</div>
							</ElOption>
						</ElSelect>
						<ElDropdown
							trigger="click"
							@command="handleNetworkCommand"
						>
							<ElButton
								class="network-menu-button"
								size="small"
								:icon="MoreFilled"
								title="网络操作"
								aria-label="网络操作"
							></ElButton>
							<template #dropdown>
								<ElDropdownMenu>
									<ElDropdownItem
										command="create"
										:icon="CirclePlusFilled"
									>
										新增
									</ElDropdownItem>
									<ElDropdownItem
										command="rename"
										:icon="Edit"
									>
										重命名
									</ElDropdownItem>
									<ElDropdownItem
										command="delete"
										:icon="Delete"
										:disabled="mainStore.networkProfiles.length <= 1"
										divided
									>
										删除
									</ElDropdownItem>
								</ElDropdownMenu>
							</template>
						</ElDropdown>
					</div>
					<div
						v-if="!mainStore.multiNetworkMode"
						class="h-[fit-content]"
					>
						-
					</div>
					<ElTag
						effect="dark"
						:type="data.isSuccessGetIp ? 'success' : 'info'"
					>
						{{ data.isSuccessGetIp ? "联机成功" : activeNetworkRunning && !data.isSuccessGetIp ? "联机中" : "未联机" }}
					</ElTag>
					<ElButton
						v-if="!data.coreVersion"
						@click="getCoreVersion(true)"
					>
						获取内核版本
					</ElButton>
					<div
						v-else
						class="network-version truncate !leading-[1em]"
					>
						<ElTooltip :content="`内核版本:${data.coreVersionFull}(不是软件的版本)`">
							<ElTag
								size="small"
								type="info"
							>
								{{ coreVersionDisplay }}
							</ElTag>
						</ElTooltip>
					</div>
					<ElTooltip content="请先停止自建服务和联机后再使用，否则内核被占用的情况下，无法进行内核更换">
						<ElBadge
							badge-class="!text-[9px] cursor-pointer ml-auto"
							:hidden="!haveNewCoreVersion"
							:offset="[-5, 6]"
							@click.stop="handleCoreManagement"
							value="N"
						>
							<ElButton
								class="core-management-button ml-auto mr-[3px]"
								:disabled="activeNetworkRunning || listenObj.server_thread_id.value"
								@click.stop="handleCoreManagement"
								:loading="data.update"
								type="primary"
								size="small"
							>
								内核管理
							</ElButton>
						</ElBadge>
					</ElTooltip>
				</div>
			</template>
			<ElSelect
				allow-create
				:reserve-keyword="false"
				filterable
				multiple
				collapse-tags
				collapse-tags-tooltip
				placeholder="请选择服务器地址"
				default-first-option
				v-model="mainStore.config.serverUrl"
				no-data-text="无服务器地址"
				@change="handleServerUrlChange"
			>
				<template #prefix>
					<div :class="mainStore.config.protocol && mainStore.config.protocol.length > 1 ? 'w-[110px]' : 'w-[80px]'">
						<ElSelect
							placeholder="协议"
							multiple
							collapse-tags
							@click.stop
							v-model="mainStore.config.protocol"
						>
							<ElOption
								v-for="item in protocols"
								:key="item"
								:label="item"
								:value="item"
							></ElOption>
						</ElSelect>
					</div>
				</template>
				<template #footer>
					<div class="text-center">
						<ElLink
							type="primary"
							size="small"
							underline="never"
							@click.stop="handleShowPublicServersDialog"
						>
							其他公共服务器
						</ElLink>
					</div>
				</template>
				<ElOption
					v-for="item in mainStore.basePeers"
					:key="item"
					:label="item"
					:value="item"
				>
					<div class="flex max-w-[calc(100vw-62px)] flex-nowrap items-center gap-[20px] overflow-hidden">
						<ElTooltip
							v-if="item && item.length > 26"
							placement="top"
							:content="item || '-'"
						>
							<p class="truncate">{{ item }}</p>
						</ElTooltip>
						<p
							v-else
							class="truncate"
						>
							{{ item }}
						</p>
						<div class="ml-auto flex-shrink-0">
							<ElButton
								@click.stop="copyText(item)"
								circle
								size="small"
								title="复制"
								:icon="CopyDocument"
							></ElButton>

							<ElButton
								@click.stop="handleDeleteServerUrl(item)"
								circle
								size="small"
								:icon="Delete"
								title="删除"
								type="danger"
							></ElButton>
						</div>
					</div>
				</ElOption>
			</ElSelect>
		</ElFormItem>
		<div class="flex flex-wrap items-center gap-[0_10px]">
			<div class="flex-1">
				<ElFormItem label="房间名">
					<template #label>
						<div class="flex items-center">
							房间名
							<!-- <ElTooltip content="对应命令行参数 --network-name">
								<ElIcon><QuestionFilled /></ElIcon>
							</ElTooltip> -->
						</div>
					</template>
					<ElInput
						maxlength="100"
						placeholder="请输入房间名"
						v-model="mainStore.config.networkName"
					></ElInput>
				</ElFormItem>
			</div>
			<div class="flex-1">
				<ElFormItem label="房间密码">
					<template #label>
						<div class="flex items-center">
							房间密码
							<!-- <ElTooltip content="对应命令行参数 --network-secret">
								<ElIcon><QuestionFilled /></ElIcon>
							</ElTooltip> -->
						</div>
					</template>
					<ElInput
						show-password
						maxlength="100"
						placeholder="请输入房间密码"
						v-model="mainStore.config.networkPassword"
						type="password"
					></ElInput>
				</ElFormItem>
			</div>
		</div>
		<div class="flex gap-[0_10px]">
			<ElFormItem label="成员名">
				<template #label>
					<div class="flex items-center">
						成员名
						<!-- <ElTooltip content="对应命令行参数 --hostname">
							<ElIcon><QuestionFilled /></ElIcon>
						</ElTooltip> -->
					</div>
				</template>
				<ElInput
					maxlength="100"
					placeholder="例如: Player1"
					v-model="mainStore.config.hostname"
				></ElInput>
			</ElFormItem>
			<ElFormItem
				class="w-[70%]"
				label="局域网IP"
			>
				<template #label>
					<div class="flex h-[22px] items-center gap-[3px]">
						<div class="mr-[8px]">IP</div>
						<ElSwitch
							v-model="mainStore.config.dhcp"
							inline-prompt
							inactive-text="固定V4"
							active-text="动态V4"
							size="small"
						></ElSwitch>
						<ElTooltip>
							<template #content>
								<div>选填V6地址，可与IPv4一起使用以进行双栈操作</div>
								<div>----------------------------------------</div>
								<div>当前V6地址: {{ mainStore.config.ipv6 || "-" }}</div>
							</template>
							<ElButton
								text
								size="small"
								class="cursor-pointer"
								@click="handleDealIpv6"
								:type="mainStore.config.ipv6 ? 'success' : 'info'"
							>
								V6
							</ElButton>
						</ElTooltip>
						<ElDivider direction="vertical" />
						<ElButton
							@click.stop="handleCopyIp"
							type="primary"
							text
							size="small"
							title="复制V4"
							:icon="CopyDocument"
						></ElButton>
						<!-- <ElTooltip content="对应命令行参数 --ipv4">
							<ElIcon><QuestionFilled /></ElIcon>
						</ElTooltip> -->
					</div>
				</template>
				<ElInput
					maxlength="100"
					:readonly="mainStore.config.dhcp"
					:placeholder="activeNetworkRunning && mainStore.config.dhcp ? '等待动态分配IP...' : '例如: 10.126.126.1'"
					v-model="mainStore.config.ipv4"
				>
					<template #prefix>
						<ElTooltip
							class="!text-[10px]"
							placement="top-end"
							:content="mainStore.config.dhcp ? '动态获取无法手动填写' : '固定IP可以手动填写'"
						>
							<ElTag
								size="small"
								:type="mainStore.config.dhcp ? 'info' : 'success'"
							>
								{{ mainStore.config.dhcp ? "只读" : "可填" }}
							</ElTag>
						</ElTooltip>
					</template>
				</ElInput>
			</ElFormItem>
		</div>
	</ElForm>
	<!-- <div class="flex justify-center items-center gap-[5px]">
		<el-button>分享当前配置</el-button>
		<el-button>导入联机配置</el-button>
	</div> -->
	<div class="mt-auto flex items-start">
		<div>
			<div class="pt-[4px]">
				<ElDropdown
					@command="handleStartCommand"
					split-button
					trigger="click"
					size="default"
					placement="right-end"
					:type="!activeNetworkRunning ? 'primary' : 'danger'"
					:disabled="activeNetworkStarting || !data.coreVersion || data.update"
					@click="handleConnection"
				>
					{{ !activeNetworkRunning ? "启动联机" : "停止联机" }}
					<template #dropdown>
						<ElDropdownMenu>
							<ElDropdownItem
								:icon="SetUp"
								command="create_server"
							>
								自建服务器
								<ElTag
									size="small"
									class="ml-[5px]"
									:type="listenObj.server_thread_id.value ? 'success' : 'info'"
								>
									{{ listenObj.server_thread_id.value ? "运行中" : "未运行" }}
								</ElTag>
							</ElDropdownItem>
							<ElDropdownItem
								:icon="Tools"
								command="toml"
								:disabled="activeNetworkRunning"
							>
								使用外部配置文件
							</ElDropdownItem>
							<ElDropdownItem disabled>
								<ElDivider class="!m-0 !h-[2px]" />
							</ElDropdownItem>
							<ElDropdownItem
								command="config_admin"
								:icon="Platform"
							>
								房间配置管理
							</ElDropdownItem>
							<ElDropdownItem
								command="save_config_admin"
								:icon="CirclePlusFilled"
							>
								保存当前房间配置
							</ElDropdownItem>
							<ElDropdownItem
								command="game_start_config"
								:icon="SwitchFilled"
							>
								本地游戏列表
							</ElDropdownItem>
							<ElDropdownItem disabled>
								<ElDivider class="!m-0 !h-[2px]" />
							</ElDropdownItem>
							<ElDropdownItem
								command="cidr"
								:icon="Share"
							>
								子网代理
							</ElDropdownItem>
							<!-- <ElDropdownItem
								command="import_config"
								:icon="Link"
							>
								导入联机配置
							</ElDropdownItem>
							<ElDropdownItem
								command="share_config"
								:icon="Share"
							>
								分享联机配置
							</ElDropdownItem> -->
							<ElDropdownItem
								command="reconnect"
								:icon="RefreshRight"
							>
								重新联机
							</ElDropdownItem>
						</ElDropdownMenu>
					</template>
				</ElDropdown>
			</div>
			<div class="mt-[10px] pl-[2px]">
				<ElTooltip
					placement="top"
					content="日志"
				>
					<ElButton
						:type="!data.logVisible ? 'info' : 'warning'"
						@click="handleShowLogDialog"
						:icon="List"
						size="small"
						plain
					></ElButton>
				</ElTooltip>
				<!-- <ElTooltip
					placement="left"
					content="房间信息"
				> -->
				<ElButton
					class="!ml-[7px]"
					@click="handleShowMemberDialog"
					plain
					type="success"
					size="small"
				>
					房间信息
				</ElButton>
				<!-- </ElTooltip> -->
			</div>
		</div>
		<div class="ml-auto">
			<ElCheckbox
				v-model="mainStore.config.disbleP2p"
				size="small"
			>
				强制中转
			</ElCheckbox>
			<ElTooltip
				placement="top-start"
				content="自启后隐藏于托盘，不显示界面"
			>
				<ElCheckbox
					@change="handleAutoStartByTask"
					:model-value="mainStore.clientConfig.autoStart"
					size="small"
				>
					开机自启
				</ElCheckbox>
			</ElTooltip>
			<div class="flex items-center gap-[0_2px]">
				<ElDropdown
					@command="handleStartCommand"
					trigger="click"
					:show-arrow="false"
				>
					<ElButton
						:icon="Share"
						size="small"
					>
						分享/导入
					</ElButton>
					<template #dropdown>
						<el-dropdown-item command="share_config">分享联机配置</el-dropdown-item>
						<el-dropdown-item command="import_config">导入联机配置</el-dropdown-item>
					</template>
				</ElDropdown>
				<div>
					<ElButton
						@click="handleShowAdvanceDialog"
						:icon="Setting"
						size="small"
					>
						高级选项
					</ElButton>
				</div>
			</div>
			<div class="flex items-center gap-[0_5px]">
				<div>
					<ElButton
						plain
						type="primary"
						size="small"
						:icon="MagicStick"
						@click="handleShowToolDialog"
					>
						增强工具
					</ElButton>
				</div>

				<ElBadge
					badge-class="!text-[9px] cursor-pointer"
					:hidden="!hasNewVersion"
					:offset="[6, 7]"
					value="N"
				>
					<!-- <ElTooltip :disabled="!data.hasNewVersion" content="有新版发布了!"> -->
					<ElLink
						class="ml-[8px] truncate pb-[2px] !text-[9px]"
						type="info"
						underline="never"
						@click="open('https://github.com/EasyTier/EasytierGame')"
					>
						EasytierGame主页
					</ElLink>
					<!-- </ElTooltip> -->
				</ElBadge>
			</div>
		</div>
	</div>
	</div>
	<ElDialog
		width="95%"
		top="10px"
		append-to-body
		:z-index="10"
		class="!mb-0"
		v-model="coreManagementData.visible"
		:close-on-press-escape="false"
		title="内核管理"
	>
		<div>
						<ElText>当前版本: {{ data.coreVersionFull || data.coreVersion || "-" }}</ElText>
			<div v-if="data.update">
				<ElProgress :percentage="progress"></ElProgress>
			</div>
		</div>
		<div class="mt-[5px] pb-[5px]">
			<ElText class="!mr-[10px]">选择一个内核版本安装</ElText>
			<ElButton
				:loading="coreManagementData.loading"
				@click="getReleaseList"
				size="small"
			>
				刷新
			</ElButton>
			<ElTooltip
				placement="top"
				content="打开内核缓存目录"
			>
				<ElButton
					:icon="Folder"
					size="small"
					@click="handleOpenCache"
				></ElButton>
			</ElTooltip>
		</div>
		<ElSelect
			placeholder="请选择内核版本"
			no-data-text="正在获取中..."
			popper-class="!h-[120px]"
			v-model="coreManagementData.data"
		>
			<ElOption
				v-for="(release, idx) in data.releaseList"
				:key="`${idx}-ray`"
				:label="release[0]"
				:value="`${release[2]}<>${release[1]}`"
			>
				{{ release ? release[0] : "" }}
			</ElOption>
		</ElSelect>
		<div class="mt-[10px] pb-[5px]">
			<ElTooltip content="不使用出国软件也能告诉下载github Release包的地址，可自行搜索替换使用">
				<ElText>github下载加速地址</ElText>
			</ElTooltip>
		</div>
		<ElInput
			v-model="mainStore.githubFastUrl"
			placeholder="请输入github加速地址"
		>
			<template #append>
				<ElTooltip content="github加速链接的发布地址,当前地址失效后,访问它获取最新的地址">
					<ElButton @click="open('https://ghproxy.link/')">发布地址</ElButton>
				</ElTooltip>
			</template>
		</ElInput>
		<template #footer>
			<div class="text-right">
				<ElButton
					size="small"
					:loading="data.update"
					@click="handleInstallCore"
					type="primary"
				>
					安装选中内核
				</ElButton>
				<ElButton
					size="small"
					type="warning"
					@click="addQQGroup"
				>
					加群获取
				</ElButton>
				<ElButton
					size="small"
					@click="coreManagementData.visible = false"
				>
					取消
				</ElButton>
			</div>
		</template>
	</ElDialog>
	<ElDialog
		width="95%"
		top="10px"
		append-to-body
		:z-index="10"
		class="!mb-0"
		v-model="importConfigData.visible"
		:close-on-press-escape="false"
		title="导入分享"
	>
		<ElInput
			type="textarea"
			:rows="6"
			placeholder="请粘贴分享的配置"
			v-model="importConfigData.data"
		></ElInput>
		<template #footer>
			<div>
				<el-text type="danger">导入成功后，您当前的部分配置将被替换</el-text>
			</div>
			<div class="text-right">
				<ElButton
					size="small"
					@click="handleStartImport"
					type="primary"
				>
					导入
				</ElButton>
			</div>
		</template>
	</ElDialog>
	<ElDialog
		width="95%"
		top="30px"
		append-to-body
		:z-index="10"
		class="!mb-0"
		v-model="configStart.visible"
		:close-on-press-escape="false"
		title="配置文件启动"
	>
		<div class="flex items-center gap-[0_4px]">
			<span>启用</span>
			<ElSwitch v-model="mainStore.configStartEnable"></ElSwitch>
			<ElTooltip content="启用后将完全使用选中的配置文件作为联机配置，其余界面配置不会生效">
				<ElIcon class="ml-[3px]"><QuestionFilled /></ElIcon>
			</ElTooltip>
			<ElButton
				@click="openConfigDir"
				size="small"
			>
				打开存储目录
			</ElButton>
			<ElButton
				@click="handleStartCommand('toml')"
				type="primary"
				:icon="RefreshRight"
				size="small"
			>
				刷新
			</ElButton>
		</div>
		<div class="mt-[5px]">
			<ElSelect
				v-model="mainStore.configPath"
				no-data-text="目录没有配置文件"
				placeholder="选择配置文件"
				filterable
			>
				<ElOption
					v-for="item in configStart.list"
					:key="item.path"
					:value="item.path"
					:label="item.name"
				></ElOption>
			</ElSelect>
		</div>
		<template #footer>
			<div class="text-right">
				<ElButton
					size="small"
					@click="configStart.visible = false"
					type="danger"
				>
					关闭
				</ElButton>
			</div>
		</template>
	</ElDialog>
	<ElDialog
		width="95%"
		top="30px"
		append-to-body
		:z-index="10"
		class="!mb-0"
		v-model="configAdminData.visible"
		:close-on-press-escape="false"
		title="房间配置管理"
	>
		<div class="flex items-center">
			<ElButton
				@click="openConfigAdminDir"
				size="small"
			>
				打开存储目录
			</ElButton>
			<ElButton
				@click="handleStartCommand('config_admin')"
				type="primary"
				:icon="RefreshRight"
				size="small"
			>
				刷新
			</ElButton>
			<ElTooltip
				placement="top-start"
				:offset="2"
				:show-arrow="false"
				content="删除选中配置"
			>
				<ElButton
					class="!ml-auto"
					:icon="Delete"
					@click="handleDeleteAdminConfig"
					type="danger"
					size="small"
				></ElButton>
			</ElTooltip>
		</div>
		<div class="mt-[5px]">
			<ElSelect
				v-model="configAdminData.fileName"
				no-data-text="目录没有配置文件"
				placeholder="选择配置文件"
				filterable
			>
				<ElOption
					v-for="item in configAdminData.list"
					:key="item.path"
					:value="item.path"
					:label="item.name"
				></ElOption>
			</ElSelect>
		</div>
		<template #footer>
			<div class="text-right">
				<div class="mb-[5px]">
					<ElAlert
						show-icon
						type="warning"
						title="打开目录删除文件即可删除配置"
					></ElAlert>
				</div>

				<ElButton
					size="small"
					@click="handleExchangeAdminConfig"
					type="primary"
				>
					切换选中配置
				</ElButton>
				<ElButton
					size="small"
					@click="configAdminData.visible = false"
					plain
				>
					关闭
				</ElButton>
			</div>
		</template>
	</ElDialog>
	<ElDialog
		width="95%"
		top="30px"
		append-to-body
		:z-index="10"
		class="!mb-0"
		title="IPV6地址填写"
		:close-on-press-escape="false"
		:close-on-click-modal="false"
		:show-close="false"
		v-model="ipv6InputDialog.visible"
	>
		<ElInput
			v-model="mainStore.config.ipv6"
			clearable
			placeholder="请输入IPV6地址"
		></ElInput>
		<template #footer>
			<div class="text-right">
				<ElButton
					type="primary"
					size="small"
					@click="handleValidateIpv6"
				>
					确定
				</ElButton>
			</div>
		</template>
	</ElDialog>
</template>
<script setup lang="ts">
	import { invoke } from "@tauri-apps/api/core";
	import { listen, type UnlistenFn } from "@tauri-apps/api/event";
	import { open, Command } from "@tauri-apps/plugin-shell";
	import {
		QuestionFilled,
		Delete,
		Edit,
		MoreFilled,
		List,
		CirclePlusFilled,
		Setting,
		Share,
		RefreshRight,
		Link,
		Tools,
		MagicStick,
		SetUp,
		Folder,
		CopyDocument,
		Platform,
		SwitchFilled
	} from "@element-plus/icons-vue";
	import { reactive, onBeforeUnmount, onMounted, ref, toRaw, computed, watch } from "vue";
	import { useTray, setTrayRunState, setTrayTooltip, checkNewVersion, hasNewVersion } from "~/composables/tray";
	import { getMatches } from "@tauri-apps/plugin-cli";
	import { initStartWinIpBroadcast } from "~/composables/netcard";
	import useMainStore, { type NetworkProfile } from "@/stores/index";
	import { ElMessage, ElMessageBox, ElTooltip } from "element-plus";
	import { getCurrentWindow, PhysicalSize, type Window } from "@tauri-apps/api/window";
	import { getAllWebviewWindows, WebviewWindow } from "@tauri-apps/api/webviewWindow";
	import etWindows, { dataSubscribe } from "@/composables/windows";
	import { resourceDir as getResourceDir, join } from "@tauri-apps/api/path";
	import { readDir, exists, mkdir, BaseDirectory, readTextFile, readFile, writeFile, remove as removeFile, stat } from "@tauri-apps/plugin-fs";
	import { updateConfigJson, updateConfigJsonBounce } from "~/composables/configJson";
	import { writeText, readText } from "@tauri-apps/plugin-clipboard-manager";
	import { sortedUniq, uniq } from "lodash-es";
	import { addQQGroup, supportProtocols, preventSleep, stopPreventSleep, ATJ, copyText, isValidWindowsFileName, mixedArray } from "~/utils";
	import { ElConfirmDanger, ElConfirmPrimary } from "~/utils/element";
	import { getServerArgs } from "@/composables/server";
	import { isIPv6 } from "is-ip";

	let is_close = false;
	const publicPeersLink = import.meta.env.VITE_PUBLIC_PEERS_URL;
	const mainStore = useMainStore();
	const tray = await useTray(
		true,
		async () => {
			is_close = true;
			await stopAllNetworks();
			await invoke("stop_command", { child_id: data.winipBcPid || 0 });
			await invoke("stop_command", { child_id: listenObj.server_thread_id.value || 0 });
			await stopPreventSleep(); //关闭防休眠
		},
		async () => {
			await handleConnection();
			return activeNetworkRunning.value;
		},
		async () => {
			await handleReconnect();
		},
		async () => {
			await handleShowPublicServersDialog();
		}
	);

	const protocols = supportProtocols();
	const data = reactive({
		//easytierGame有没有新版
		logVisible: false,
		cidrVisible: false,
		advanceVisible: false,
		toolVisible: false,
		gameListVisible: false,
		nodesListVisible: false,
		serverVisible: false,
		winipBcPid: 0, //WinIPBroadcast进程id
		winipBcStart: false,
		memberVisible: false,
		log: "",
		serverLog: "", //服务端日志
		update: false,
		releaseList: [[]],
		coreVersion: "-",
		coreVersionFull: "-",
		isSuccessGetIp: false,
		startLoading: false,
		isStart: false,
		connectionSuccess: false,
		configJsonSeverUrl: [] // 本地保存一次，用于回填config.json
	});

	type NetworkRuntime = {
		pid: number;
		rpcPort: number;
		status: "starting" | "running" | "stopped" | "error";
		ipv4: string;
		log: string;
		error: string;
		timer?: number;
	};

	const activeNetworkId = ref("");
	const switchingNetwork = ref(false);
	const networkRuntimes = reactive<Record<string, NetworkRuntime>>({});
	const activeNetworkRunning = computed(() => {
		const status = networkRuntimes[activeNetworkId.value]?.status;
		return status === "starting" || status === "running";
	});
	const activeNetworkStarting = computed(() => networkRuntimes[activeNetworkId.value]?.status === "starting");
	const cloneConfig = (value: unknown) => JSON.parse(JSON.stringify(toRaw(value)));
	const clientConfigKeys = ["autoStart", "connectAfterStart", "enablePreventSleep", "enableNetCardMetric", "netCardMetricValue"];
	const cloneNetworkConfig = (value: unknown) => {
		const config = cloneConfig(value) as Record<string, any>;
		for (const key of clientConfigKeys) delete config[key];
		return config;
	};
	const activeNetworkConfig = (profile: NetworkProfile) => ({
		...cloneNetworkConfig(profile.config),
		autoStart: mainStore.clientConfig.autoStart,
		connectAfterStart: mainStore.clientConfig.connectAfterStart,
		enablePreventSleep: mainStore.clientConfig.enablePreventSleep,
		enableNetCardMetric: mainStore.clientConfig.enableNetCardMetric,
		netCardMetricValue: mainStore.clientConfig.netCardMetricValue
	});
	const profileById = (id: string) => mainStore.networkProfiles.find(profile => profile.id === id);
	const networkSettings = () => ({
		configStartEnable: mainStore.configStartEnable,
		configPath: mainStore.configPath,
		cidrEnable: mainStore.cidrEnable,
		proxyForwardBySystem: mainStore.proxyForwardBySystem
	});
	const profileSettings = (profile: NetworkProfile) => ({
		configStartEnable: profile.configStartEnable ?? false,
		configPath: profile.configPath ?? "",
		cidrEnable: profile.cidrEnable ?? false,
		proxyForwardBySystem: profile.proxyForwardBySystem ?? false
	});
	// 多网络模式下为重复的虚拟网卡名称追加稳定短标识，避免 Windows 网卡名称冲突。
	const getNetworkDeviceName = () => {
		const requestedName = String(mainStore.config.devNameValue || "").trim();
		if (!mainStore.multiNetworkMode || !mainStore.config.devName || !requestedName) return requestedName;
		const sameNames = mainStore.networkProfiles.filter(profile => {
			const config = profile.config || {};
			return Boolean(config.devName) && String(config.devNameValue || "").trim() === requestedName;
		}).length;
		if (sameNames <= 1) return requestedName;
		const suffix = activeNetworkId.value.replace(/^network-/, "").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6);
		return `${requestedName}-${suffix}`;
	};

	const migrateClientConfig = () => {
		if (mainStore.clientConfigMigrated) return;
		mainStore.clientConfig = {
			...mainStore.clientConfig,
			autoStart: Boolean(mainStore.config.autoStart),
			connectAfterStart: Boolean(mainStore.config.connectAfterStart),
			enablePreventSleep: Boolean(mainStore.config.enablePreventSleep),
			enableNetCardMetric: Boolean(mainStore.config.enableNetCardMetric),
			netCardMetricValue: Number(mainStore.config.netCardMetricValue) || 1
		};
		mainStore.clientConfigMigrated = true;
	};

	const initializeNetworkProfiles = () => {
		migrateClientConfig();
		const legacySettings = networkSettings();
		if (!Array.isArray(mainStore.networkProfiles) || mainStore.networkProfiles.length <= 0) {
			const id = "network-" + crypto.randomUUID();
			mainStore.networkProfiles = [{
				id,
				name: mainStore.config.networkName || "配置1",
				config: cloneNetworkConfig(mainStore.config),
				...legacySettings
			}];
			mainStore.activeNetworkId = id;
		}
		const selectedId = mainStore.activeNetworkId || mainStore.networkProfiles[0].id;
		mainStore.networkProfiles.forEach(profile => {
			profile.config = cloneNetworkConfig(profile.config);
			if (profile.configStartEnable === undefined) profile.configStartEnable = profile.id === selectedId ? legacySettings.configStartEnable : false;
			if (profile.configPath === undefined) profile.configPath = profile.id === selectedId ? legacySettings.configPath : "";
			if (profile.cidrEnable === undefined) profile.cidrEnable = profile.id === selectedId ? legacySettings.cidrEnable : false;
			if (profile.proxyForwardBySystem === undefined) profile.proxyForwardBySystem = profile.id === selectedId ? legacySettings.proxyForwardBySystem : false;
		});
		const selected = profileById(selectedId) || mainStore.networkProfiles[0];
		activeNetworkId.value = selected.id;
		mainStore.activeNetworkId = selected.id;
		switchingNetwork.value = true;
		mainStore.$patch({ config: activeNetworkConfig(selected), ...profileSettings(selected) });
		switchingNetwork.value = false;
	};

	const saveActiveProfile = () => {
		if (switchingNetwork.value || !activeNetworkId.value) return;
		const profile = profileById(activeNetworkId.value);
		if (profile) {
			profile.config = cloneNetworkConfig(mainStore.config);
			Object.assign(profile, networkSettings());
			updateConfigJsonBounce(data.configJsonSeverUrl);
		}
	};

	const syncActiveRuntimeView = () => {
		const runtime = networkRuntimes[activeNetworkId.value];
		data.isStart = runtime?.status === "starting" || runtime?.status === "running";
		data.startLoading = runtime?.status === "starting";
		data.isSuccessGetIp = Boolean(runtime?.ipv4);
		data.log = runtime?.log || "";
		if (runtime?.ipv4 && mainStore.config.dhcp) mainStore.config.ipv4 = runtime.ipv4;
	};

	const syncTrayRunState = async () => {
		const anyRunning = Object.values(networkRuntimes).some(item => item.status === "starting" || item.status === "running");
		await setTrayRunState(tray, anyRunning);
		await setTrayTooltip(tray, anyRunning ? "有联机网络运行中" : undefined);
	};

	const pollNetwork = (id: string) => {
		const runtime = networkRuntimes[id];
		if (!runtime || runtime.timer) return;
		runtime.timer = window.setInterval(async () => {
			const current = networkRuntimes[id];
			if (!current || (current.status !== "starting" && current.status !== "running")) return;
			try {
				const raw = await invoke<string>("get_network_cli", { rpc_port: current.rpcPort, action: "members" });
				const members = JSON.parse(raw || "[]") as Array<{ cost?: string; ipv4?: string }>;
				const local = members.find(member => String(member.cost).toLowerCase() === "local");
				current.status = "running";
				current.ipv4 = local?.ipv4 || current.ipv4;
				if (local?.ipv4) {
					await setTrayRunState(tray, true);
					await setTrayTooltip(tray, "有联机网络运行中");
				}
				if (id === activeNetworkId.value) syncActiveRuntimeView();
			} catch {
				// RPC 尚未就绪时保留启动状态，避免短暂失败导致网络被误判为停止。
			}
		}, 1000);
	};

	const stopNetwork = async (id: string) => {
		const runtime = networkRuntimes[id];
		if (!runtime) return;
		if (runtime.timer) {
			clearInterval(runtime.timer);
			runtime.timer = undefined;
		}
		if (runtime.pid) await invoke("stop_command", { child_id: runtime.pid });
		runtime.status = "stopped";
		runtime.pid = 0;
		runtime.rpcPort = 0;
		runtime.ipv4 = "";
		if (id === activeNetworkId.value) {
			data.isStart = false;
			data.isSuccessGetIp = false;
			data.startLoading = false;
			data.log = "";
			if (mainStore.config.dhcp) mainStore.config.ipv4 = "";
			await syncTrayRunState();
		}
	};

	const stopAllNetworks = async () => {
		await Promise.all(Object.keys(networkRuntimes).map(id => stopNetwork(id)));
		await syncTrayRunState();
	};

	const stopInactiveNetworks = async () => {
		await Promise.all(
			Object.keys(networkRuntimes)
				.filter(id => id !== activeNetworkId.value)
				.map(id => stopNetwork(id))
		);
		syncActiveRuntimeView();
		await syncTrayRunState();
	};

	const startActiveNetwork = async () => {
		const id = activeNetworkId.value;
		if (!id) return;
		const existing = networkRuntimes[id];
		if (existing?.status === "starting" || existing?.status === "running") return;
		const args = await getArgs();
		if (!args.length) return;
		const runtime: NetworkRuntime = {
			pid: 0,
			rpcPort: 0,
			status: "starting",
			ipv4: "",
			log: "",
			error: ""
		};
		networkRuntimes[id] = runtime;
		syncActiveRuntimeView();
		try {
			const result = await invoke<{ pid: number; rpcPort: number }>("run_network_command", {
				args,
				network_id: id
			});
			runtime.pid = result.pid;
			runtime.rpcPort = result.rpcPort;
			pollNetwork(id);
			await setTrayRunState(tray, true);
			await setTrayTooltip(tray, "请求联机中...");
		} catch (error) {
			runtime.status = "error";
			runtime.error = String(error);
			data.log = runtime.error;
			data.startLoading = false;
			ElMessage.error(runtime.error);
		}
	};

	const selectNetwork = async (id: string) => {
		if (id === activeNetworkId.value) return;
		const profile = profileById(id);
		if (!profile) return;
		saveActiveProfile();
		switchingNetwork.value = true;
		activeNetworkId.value = id;
		mainStore.activeNetworkId = id;
		mainStore.$patch({ config: activeNetworkConfig(profile), ...profileSettings(profile) });
		await nextTick();
		switchingNetwork.value = false;
		syncActiveRuntimeView();
	};

	const createNetwork = async () => {
		try {
			const result = await ElMessageBox.prompt("请输入网络名称", "新建联机网络", {
				confirmButtonText: "创建",
				cancelButtonText: "取消",
				inputValue: "配置" + (mainStore.networkProfiles.length + 1),
				inputValidator: value => Boolean(value?.trim()) || "网络名称不能为空"
			});
			saveActiveProfile();
			const id = "network-" + crypto.randomUUID();
			const config = cloneNetworkConfig(mainStore.config);
			config.networkName = "";
			config.networkPassword = "";
			config.ipv4 = "";
			mainStore.networkProfiles.push({ id, name: result.value.trim(), config, ...networkSettings() });
			await selectNetwork(id);
			ElMessage.success("已创建联机网络");
		} catch {
			// 用户取消创建时保持当前网络。
		}
	};

	const renameActiveNetwork = async () => {
		const profile = profileById(activeNetworkId.value);
		if (!profile) return;
		try {
			const result = await ElMessageBox.prompt("请输入新的网络名称", "重命名网络", {
				confirmButtonText: "保存",
				cancelButtonText: "取消",
				inputValue: profile.name,
				inputValidator: value => Boolean(value?.trim()) || "网络名称不能为空"
			});
			profile.name = result.value.trim();
			updateConfigJsonBounce(data.configJsonSeverUrl);
			ElMessage.success("网络名称已更新");
		} catch {
			// 用户取消重命名时保持原名称。
		}
	};

	const removeActiveNetwork = async () => {
		if (mainStore.networkProfiles.length <= 1) {
			ElMessage.warning("至少保留一个联机网络");
			return;
		}
		try {
			await ElMessageBox.confirm("删除当前网络配置？运行中的网络会先断开。", "删除网络", {
				confirmButtonText: "删除",
				cancelButtonText: "取消",
				type: "warning"
			});
			const id = activeNetworkId.value;
			await stopNetwork(id);
			mainStore.networkProfiles = mainStore.networkProfiles.filter(profile => profile.id !== id);
			const next = mainStore.networkProfiles[0];
			await selectNetwork(next.id);
		} catch {
			// 用户取消删除时保持当前网络。
		}
	};

	const handleNetworkCommand = async (command: string | number | object) => {
		if (command === "create") await createNetwork();
		if (command === "rename") await renameActiveNetwork();
		if (command === "delete") await removeActiveNetwork();
	};

	watch(
		() => mainStore.config,
		() => saveActiveProfile(),
		{ deep: true }
	);

	watch(
		() => [mainStore.configStartEnable, mainStore.configPath, mainStore.cidrEnable, mainStore.proxyForwardBySystem],
		() => saveActiveProfile()
	);

	watch(
		() => mainStore.multiNetworkMode,
		async (enabled, previous) => {
			if (previous && !enabled) await stopInactiveNetworks();
			syncActiveRuntimeView();
		}
	);

	let unlistenNetworkOutput: UnlistenFn | null = null;
	let unlistenNetworkExit: UnlistenFn | null = null;
	const listenNetworkEvents = async () => {
		unlistenNetworkOutput = await listen<{ network_id: string; line: string }>("network-command-output", event => {
			const runtime = networkRuntimes[event.payload.network_id];
			if (!runtime) return;
			runtime.log = (runtime.log + event.payload.line + "\n").split("\n").slice(-1001).join("\n");
			if (runtime.status === "starting") runtime.status = "running";
			if (event.payload.network_id === activeNetworkId.value) syncActiveRuntimeView();
		});
		unlistenNetworkExit = await listen<{ network_id: string; pid: number; code: number | null }>("network-process-exit", event => {
			const runtime = networkRuntimes[event.payload.network_id];
			if (!runtime || (runtime.pid !== 0 && runtime.pid !== event.payload.pid)) return;
			runtime.pid = event.payload.pid;
			if (runtime.timer) clearInterval(runtime.timer);
			runtime.timer = undefined;
			runtime.status = event.payload.code === 0 ? "stopped" : "error";
			runtime.error = event.payload.code === 0 ? "" : "内核已退出，代码 " + event.payload.code;
			if (event.payload.network_id === activeNetworkId.value && mainStore.config.dhcp) mainStore.config.ipv4 = "";
			if (event.payload.network_id === activeNetworkId.value) syncActiveRuntimeView();
		});
	};

	const configStart = reactive<{ list: Array<{ path: string; name: string }>; [key: string]: any }>({
		visible: false,
		loading: false,
		list: [] //配置文件列表
	});

	const configAdminData = reactive<{ fileName: string; list: Array<{ path: string; name: string }>; [key: string]: any }>({
		visible: false,
		loading: false,
		list: [],
		fileName: ""
	});

	const importConfigData = reactive<{ data: ""; [key: string]: any }>({
		visible: false,
		loading: false,
		data: ""
	});

	const coreManagementData = reactive<{ data: ""; [key: string]: any }>({
		visible: false,
		loading: false,
		data: ""
	});

	const closePrevent = async () => {
		const appWindow = getCurrentWindow();
		if (appWindow.label == "main") {
			appWindow.onCloseRequested(async event => {
				// console.error(appWindow.label);
				if (!is_close) {
					// console.error(1);s
					event.preventDefault();
					appWindow.hide();
				}
			});
		}
	};

	const ipv6InputDialog = reactive<{ visible: boolean; [key: string]: any }>({
		visible: false
	});

	const handleDealIpv6 = async () => {
		ipv6InputDialog.visible = true;
	};

	const handleValidateIpv6 = () => {
		mainStore.config.ipv6 = mainStore.config.ipv6?.trim() || "";
		if (mainStore.config.ipv6 && !isIPv6(mainStore.config.ipv6)) {
			ElMessage.error("请输入正确的IPV6地址");
			return;
		}
		ipv6InputDialog.visible = false;
	};

	const handleCopyIp = async () => {
		const v6 = mainStore.config.ipv6?.trim();
		const v4 = mainStore.config.ipv4?.trim();
		if (v6) {
			const [err] = await ElConfirmPrimary("检测到您填写了IPV6地址，是否复制IPV6地址？", "提示", {
				confirmButtonText: "复制IPV6",
				cancelButtonText: "复制IPV4"
			});
			if (!err) {
				await copyText(v6);
			} else {
				if (!v4) {
					ElMessage.error("没有IPV4地址，无法复制");
					return;
				}
				if (activeNetworkRunning.value || !mainStore.config.dhcp) {
					await copyText(v4);
				} else {
					await copyText(v4, "复制成功,联机后IP可能会变化");
				}
			}
		} else {
			if (!v4) {
				ElMessage.error("没有IPV4地址，无法复制");
				return;
			}
			if (activeNetworkRunning.value || !mainStore.config.dhcp) {
				await copyText(v4);
			} else {
				await copyText(v4, "复制成功,联机后IP可能会变化");
			}
		}
	};

	const handleOpenCache = async () => {
		const cache_path = import.meta.env.VITE_CACHE_PATH;
		const resourceDir = await getResourceDir();
		const configPath = await join(resourceDir, cache_path);
		const isExists = await exists(cache_path, { baseDir: BaseDirectory.Resource });
		if (!isExists) {
			try {
				await mkdir(cache_path, { baseDir: BaseDirectory.Resource });
			} catch (err) {}
		}
		// console.error(configPath);
		await Command.create("explorer", [configPath]).execute();
	};

	const handleDeleteServerUrl = (url: string) => {
		const newBasePeers = [...mainStore.basePeers];
		const idx = newBasePeers.indexOf(url);
		if (idx >= 0) {
			const selectIdx = mainStore.config.serverUrl.indexOf(url);
			if (selectIdx >= 0) {
				mainStore.config.serverUrl.splice(selectIdx, 1);
			}
			newBasePeers.splice(idx, 1);
		}
		mainStore.basePeers = uniq([...newBasePeers]);
		if (mainStore.basePeers.length > 0 && mainStore.config.serverUrl.length <= 0) {
			mainStore.config.serverUrl = [mainStore.basePeers[0]];
		}
	};

	const handleServerUrlChange = () => {
		let inputProtocols: string[] = [];
		// console.log(mainStore.config.serverUrl);
		for (const p of protocols) {
			for (const url of mainStore.config.serverUrl) {
				if (url.replace(/\\/g, "/").toLowerCase().startsWith(`${p}://`)) {
					inputProtocols.push(p);
				}
			}
		}
		if (inputProtocols) {
			mainStore.config.protocol = uniq([...mainStore.config.protocol, ...inputProtocols]);
			mainStore.config.serverUrl = (mainStore.config.serverUrl || []).map(url => {
				for (const p of protocols) {
					if (url.replace(/\\/g, "/").toLowerCase().startsWith(`${p}://`)) {
						return url.slice(p.length + 3);
					}
				}
				return url;
			});
		}
		mainStore.basePeers = uniq([...mainStore.config.serverUrl, ...mainStore.basePeers]);
	};

	let getMemeberTimer: number | null = null;
	const listenObj: { [key: string]: any } = {
		unListenOutPut: null,
		unListenThreadId: null,
		unListenServerOutPut: null,
		unListenServerThreadId: null,
		unListenStartStopServer: null,
		thread_id: null,
		server_thread_id: ref(null),
		async listenOutput() {
			// const appWindow = getCurrentWindow();
			getMemeberTimer && clearInterval(getMemeberTimer);
			getMemeberTimer = setInterval(async () => {
				const [error, member] = await ATJ(invoke<string>("get_members_by_cli"));
				if(!activeNetworkRunning.value) {
					getMemeberTimer && clearInterval(getMemeberTimer);
					getMemeberTimer = null;
					ipReset();
					return;
				}
				if (!error && member !== "_EasytierGameCliFailedToConnect_") {
					const memberJson = JSON.parse(member) as Member[];
					const localData = memberJson.find(member => member?.cost == "Local");
					const ipv4 = localData?.ipv4;
					if (localData && ipv4) {
						mainStore.config.ipv4 = ipv4;
						await setTrayRunState(tray, true);
						data.isSuccessGetIp = true;
						await setTrayTooltip(tray, `IP: ${mainStore.config.ipv4}`);
						return;
					}
					ipReset();
				}
			}, 1000);
			const unListen = await listen<string>("command-output", async event => {
				data.isStart = true;
				if (event.payload) {
					data.startLoading = false;
					let devName = /tun device ready. dev: (.*)/g.exec(event.payload as string)?.[1];
					if (
						devName &&
						mainStore.clientConfig.enableNetCardMetric &&
						mainStore.clientConfig.netCardMetricValue &&
						mainStore.clientConfig.netCardMetricValue >= 1 &&
						mainStore.clientConfig.netCardMetricValue <= 9999
					) {
						try {
							const output = await Command.create(
								"netsh",
						["interface", "ipv4", "set", "interface", devName, "metric=", `${mainStore.clientConfig.netCardMetricValue}`],
								{
									encoding: "gb2312"
								}
							).execute();
						} catch (err) {
							console.error(err);
							ElMessage.error("跃点设置失败");
						}
					}
				}
				const logArr = data.log.split("\n");
				const start = logArr.length > 1000 ? logArr.length - 1000 : 0;
				data.log = logArr.slice(start).join("\n");
				data.log += (event.payload as string) + "\n";
			});
			this.unListenOutPut = () => {
				getMemeberTimer && clearInterval(getMemeberTimer);
				unListen();
			};
		},
		async listenThreadId() {
			const unListen = await listen("thread-id", event => {
				if (event.payload) {
					this.thread_id = event.payload;
				}
			});
			this.unListenThreadId = unListen;
		},
		async listenServerOutPut() {
			const unListen = await listen<string>("server-command-output", async event => {
				// console.log("server-command-output", event);
				const logArr = data.serverLog.split("\n");
				const start = logArr.length > 1000 ? logArr.length - 1000 : 0;
				data.serverLog = logArr.slice(start).join("\n");
				data.serverLog += (event.payload || "") + "\n";
			});
			this.unListenServerOutPut = unListen;
		},
		async listenServerThreadId() {
			const unListen = await listen("server-thread-id", event => {
				if (event.payload) {
					this.server_thread_id.value = event.payload;
				}
			});
			this.unListenServerThreadId = unListen;
		},

		async listenStartStopServer() {
			const unListen = await listen<{ args: Array<string> }>("startStopServer", async event => {
				await listenObj?.unListenServerOutPut?.();
				await invoke("stop_command", { child_id: listenObj.server_thread_id.value || 0 });
				if (listenObj.server_thread_id.value) {
					listenObj.server_thread_id.value = null;
				} else {
					data.serverLog = "";
					await listenObj.listenServerOutPut();
					await invoke("run_command", {
						args: event.payload.args,
						is_server: true
					});
				}
			});
			this.unListenStartStopServer = unListen;
		}
	};

	const unListenAll = async () => {
		listenObj.unListenOutPut && (await listenObj.unListenOutPut());
		await invoke("stop_command", { child_id: listenObj.thread_id || 0 });
		listenObj.thread_id = null;
	};

	const getCoreVersion = async (isClick = false) => {
		const coreVersion = await invoke("get_core_version");
		if (!coreVersion && isClick) {
			ElMessage.error("获取失败");
		}
		const rawVersion = String(coreVersion || "").replace("easytier-core ", "");
		data.coreVersionFull = rawVersion || "-";
		data.coreVersion = /\d+\.\d+\.\d+/.exec(rawVersion)?.[0] || rawVersion;
	};

	const coreVersionDisplay = computed(() => (mainStore.multiNetworkMode ? data.coreVersion : data.coreVersionFull));

	const haveNewCoreVersion = computed<boolean>(() => {
		if (!data.coreVersion) return false;
		const releaseLatestVersion = data?.releaseList?.[0]?.[0];
		if (!releaseLatestVersion) return false;
		const version = `v${/(\d+\.\d+\.\d+)/g.exec(data.coreVersion || "")?.[1]}`;
		// console.log(version, releaseLatestVersion)
		if (releaseLatestVersion != version) {
			return true;
		}
		return false;
	});

	const checkUpdate = async () => {
		// const latestVersionFileName = data.releaseList?.[0]?.[0]?.[1] as string;
		let [downloadUrl, versionFileName] = (coreManagementData.data as string).split("<>");
		if (mainStore.githubFastUrl) {
			let fastUrl = mainStore.githubFastUrl.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
			if (!fastUrl.endsWith("/")) fastUrl += "/";
			downloadUrl = fastUrl + downloadUrl;
		}
		if (versionFileName) {
			// console.error(latestVersionFileName, /\-v(\d+\.\d+\.\d+)/g.exec(latestVersionFileName));
			const version = /\-v(\d+\.\d+\.\d+)/g.exec(versionFileName)?.[1];
			const currentVersion = /(\d+\.\d+\.\d+)/g.exec(data.coreVersion || "")?.[1];
			if (version && currentVersion != version) {
				// console.error({ currentVersion, latestVersion });
				ElMessage.success(`变更为 -> ${version}`);
				return [true, downloadUrl, versionFileName];
			} else if (currentVersion === version) {
				ElMessage.success(`当前版本无需安装`);
				return [false, null, null];
			} else {
				ElMessage.error(`获取版本失败`);
				return [false, null, null];
			}
		} else {
			ElMessage.error(`获取版本失败`);
		}
		return [false, null, null];
	};

	const handleCoreManagement = async () => {
		coreManagementData.visible = true;
		// await getReleaseList();
	};

	const handleShowPublicServersDialog = async () => {
		await etWindows(
			"nodesList",
			{
				title: "公共服务器节点",
				width: 1000,
				height: 600,
				minWidth: 800,
				minHeight: 500,
				resizable: true,
				url: "#/nodesList"
			},
			(_, appWindow) => {
				data.nodesListVisible = true;
			},
			() => {
				data.nodesListVisible = false;
			}
		);
	};

	let unlistenDownload: UnlistenFn | null = null;
	let unlistenDownloadError: UnlistenFn | null = null;
	let progress = ref<number>(0);
	let size = 0;
	const handleInstallCore = async () => {
		try {
			if (!coreManagementData.data) {
				return ElMessage.error("请选择一个内核");
			}
			progress.value = 0;
			size = 0;
			data.update = true;
			await getCoreVersion();
			const [isNeedUpdate, downloadUrl, latestVersionFileName] = await checkUpdate();

			if (isNeedUpdate) {
				await stopAllNetworks();
				// console.error(downloadUrl);
				if (unlistenDownload) {
					await unlistenDownload();
				}
				if (unlistenDownloadError) {
					await unlistenDownloadError();
				}
				unlistenDownload = await listen<[number, number]>("download_core_progress", ({ payload }) => {
					size += payload[0];
					progress.value = Math.round((size / payload[1]) * 100);
				});
				unlistenDownloadError = await listen("download_core_progress_error", () => {
					data.update = false;
					progress.value = 0;
					size = 0;
					ElMessage.error("发生错误，请重试");
				});
				await invoke("download_easytier_zip", { download_url: downloadUrl, file_name: latestVersionFileName });
			}
			await getCoreVersion();
		} catch (err) {
			console.error(err);
		} finally {
			data.update = false;
		}
	};

	const getReleaseList = async () => {
		coreManagementData.loading = true;
		const list = await invoke<string[][][]>("fetch_easytier_list");
		data.releaseList = [
			...list.flat().filter(el => {
				// console.log(el, el[0], el[2], el[3]); // el[3] 是prerelease bool值
				return el && el[0] && el[2] && !el[2].includes("gui") && (el[3] != "true" || !el[3]);
			})
		] as any;
		coreManagementData.loading = false;
		// console.log(data.releaseList);
	};

	const handleAutoStartByTask = async () => {
		if (import.meta.env.DEV) return ElMessage.warning("开发环境不支持开机自启");
		await invoke("spawn_autostart", { enabled: !mainStore.clientConfig.autoStart });
		const is_enable_by_task = (await invoke("autostart_is_enabled")) as boolean;
		mainStore.clientConfig.autoStart = is_enable_by_task;
	};

	const compatibleInitAutoStart = async () => {
		// 复用已持久化的开机自启选项作为用户意图，避免 RunOnce 被系统消费后误判为关闭。
		const userWantsAutoStart = Boolean(mainStore.clientConfig.autoStart);
		try {
			const existingAutoStart = (await invoke("autostart_is_enabled")) as boolean;
			const shouldEnableAutoStart = userWantsAutoStart || existingAutoStart;
			if (shouldEnableAutoStart) {
				// 每次打开Exe重新写入三种入口，确保路径变化后仍然有效，并补回 RunOnce。
				if (import.meta.env.DEV) {
					mainStore.clientConfig.autoStart = true;
					return ElMessage.warning("开发环境不支持开机自启");
				}
				await invoke("spawn_autostart", { enabled: true });
				const refreshedAutoStart = (await invoke("autostart_is_enabled")) as boolean;
				if (!refreshedAutoStart) console.warn("开机自启入口写入失败，下次启动时将继续重试");
				// 保留用户勾选意图，即使本次写入因权限不足失败也要在下次启动重试。
				mainStore.clientConfig.autoStart = true;
				return;
			}
			mainStore.clientConfig.autoStart = false;
		} catch (err) {
			console.error(err);
			// 已经勾选时保留意图，避免一次检测异常导致开机自启被关闭。
			mainStore.clientConfig.autoStart = userWantsAutoStart;
		}
	};

	// const compatibleIpv6Listener = async () => {
	// 	// ipv6监听在后续版本合并到customListenner里了，这里做兼容处理，去掉IPV6监听
	// 	const customListenerV4 = mainStore.config.customListenerData
	// 				.trim()
	// 				.split("\n")
	// 				.map(el => el.trim())
	// 				.filter(el => el);
	// 	const udpv6 = customListenerV4.indexOf("udp://[::]:11010")
	// 	const tcpv6 = customListenerV4.indexOf("tcp://[::]:11010")
	// 	if (udpv6 != -1) {
	// 		customListenerV4.splice(udpv6, 1);
	// 	}
	// 	if (tcpv6 != -1) {
	// 		customListenerV4.splice(tcpv6, 1);
	// 	}
	// 	mainStore.config.customListenerData = customListenerV4.join("\n");
	// };

	const initConnectAfterStart = async () => {
		if (!data.coreVersion || !mainStore.clientConfig.connectAfterStart) return;
		const previous = activeNetworkId.value;
		const profiles = mainStore.multiNetworkMode
			? mainStore.networkProfiles
			: mainStore.networkProfiles.filter(profile => profile.id === activeNetworkId.value);
		for (const profile of profiles) {
			await selectNetwork(profile.id);
			if (!networkRuntimes[profile.id] || networkRuntimes[profile.id].status === "stopped") {
				await startActiveNetwork();
			}
		}
		if (previous) await selectNetwork(previous);
	};

	// 多选serverUrl兼容
	const compatibleInitServerUrl = async () => {
		if (typeof mainStore.config.serverUrl == "string") {
			mainStore.config.serverUrl = [mainStore.config.serverUrl || ""];
		}
	};

	const initGuiJson = async () => {
		const path = import.meta.env.VITE_CONFIG_FILE_NAME;
		const isExists = await exists(path, { baseDir: BaseDirectory.Resource });
		if (isExists) {
			const guiJsonStrUint8 = await readFile(path, { baseDir: BaseDirectory.Resource });
			if (guiJsonStrUint8) {
				try {
					const decoder = new TextDecoder("utf-8");
					const guiJsonStr = decoder.decode(guiJsonStrUint8);
					// console.log(guiJsonStr);
					// const regex = /^(\s*\/\/.*)/gm;
					// const regex2 = /(,?)\s*\/\/.*(?=\n|$|\r\n)/gm;
					// const resultStr = guiJsonStr.replace(regex, "").replace(regex2, "$1");
					// console.log(resultStr);
					const guiJson = JSON.parse(guiJsonStr);
					let saveServerUrl = [];
					if (guiJson.serverUrl) {
						if (Array.isArray(guiJson.serverUrl)) {
							mainStore.basePeers = uniq([...guiJson.serverUrl, ...mainStore.basePeers]);
							saveServerUrl = uniq([...guiJson.serverUrl]);
						}
						if (typeof guiJson.serverUrl === "string") {
							mainStore.basePeers = uniq([...guiJson.serverUrl.split(","), ...mainStore.basePeers]);
							saveServerUrl = [mainStore.basePeers[0] || ""];
							guiJson.serverUrl = guiJson.serverUrl ? guiJson.serverUrl.split(",") : [];
						}
					} else {
						saveServerUrl = [mainStore.basePeers.length > 0 ? mainStore.basePeers[0] || "" : ""];
					}
					data.configJsonSeverUrl = [...guiJson.serverUrl] as any;
					if (guiJson.enableKcpProxy && guiJson.enableQuicProxy) {
						// 如果同时开启kcp代理和quic代理，则禁用quic代理
						guiJson.enableQuicProxy = false;
					}
					const clientOverrides = ["autoStart", "connectAfterStart", "enablePreventSleep", "enableNetCardMetric", "netCardMetricValue"];
					const nextClientConfig = { ...mainStore.clientConfig };
					for (const key of clientOverrides) {
						if (guiJson[key] !== undefined) (nextClientConfig as Record<string, any>)[key] = guiJson[key];
						delete guiJson[key];
					}
					mainStore.$patch({
						clientConfig: nextClientConfig,
						config: {
							...mainStore.config,
							...guiJson,
							customListenerData: guiJson?.customListenerData.join("\n") || "",
							serverUrl: saveServerUrl
						}
					});
					if (mainStore.createConfigInEasytier) {
						await updateConfigJson(data.configJsonSeverUrl);
					}
				} catch (err) {
					console.error(err);
					ElMessage.error(`config.json格式或编码错误`);
				} finally {
					// mainStore.$patch({
					// 	createConfigInEasytier: true // 发现本地存在config.json 默认启用该功能
					// });
				}
			}
		}
	};

	const initAutoStartServer = async () => {
		if (mainStore.serverConfig.autoStart && data.coreVersion) {
			const args = getServerArgs();
			await listenObj?.unListenServerOutPut?.();
			await invoke("stop_command", { child_id: listenObj.server_thread_id.value || 0 });
			data.serverLog = "";
			await listenObj.listenServerOutPut();
			await invoke("run_command", {
				args,
				is_server: true
			});
		}
	};

	const initPreventSleep = async () => {
		if (mainStore.clientConfig.enablePreventSleep) {
			preventSleep();
		}
	};

	const mountedShow = async () => {
		const args = await getMatches();
		if (!args.args?.["task-auto-start"]?.value) {
			const appWindow = getCurrentWindow();
			await appWindow.show();
			await appWindow.setFocus();
		}
		const appWindow = getCurrentWindow();
		const logicalAppSize = {
			width: 340,
			height: 305
		};
		const scaleFactor = await appWindow.scaleFactor();
		const size = new PhysicalSize(Math.ceil(logicalAppSize.width * scaleFactor), Math.ceil(logicalAppSize.height * scaleFactor));
		appWindow.setSize(size);
		appWindow.onScaleChanged(({ payload: { scaleFactor } }) => {
			console.log("scaleFactor", scaleFactor);
			appWindow.setSize(new PhysicalSize(Math.ceil(logicalAppSize.width * scaleFactor), Math.ceil(logicalAppSize.height * scaleFactor)));
		});
	};

	let logsTimer: number | null = null;
	let serverLogsTimer: number | null = null;
	let cidrTimer: number | null = null;

	onMounted(async () => {
		initializeNetworkProfiles();
		await listenNetworkEvents();
		await compatibleInitServerUrl();
		await initGuiJson();
		await compatibleInitAutoStart();
		// await initAutoStart();
		// await initStartWinIpBroadcast();  // 对于三层tun而言，winipbroadcast没有作用，先禁用
		await getCoreVersion();
		await listenObj.listenThreadId();
		await listenObj.listenServerThreadId();
		await listenObj.listenStartStopServer();
		await initConfigDir();
		await initAutoStartServer();
		await initConnectAfterStart();
		initPreventSleep();
		mountedShow(); // 不需要await
		closePrevent();
		if (import.meta.env.PROD) {
			getReleaseList();
			checkNewVersion();
		}
		await storageDialog();
	});

	// storageEventEmitter.addEventListener("localStorageChange", () => {
	// 	if(mainStore.createConfigInEasytier) {
	// 		updateConfigJsonBounce(data.configJsonSeverUrl)
	// 	}
	// })

	dataSubscribe(null, () => {
		return data.configJsonSeverUrl;
	});

	onBeforeUnmount(() => {
		stopAllNetworks();
		unlistenNetworkOutput && unlistenNetworkOutput();
		unlistenNetworkExit && unlistenNetworkExit();
		unListenAll();
		listenObj.unListenReleaseList && listenObj.unListenReleaseList();
		listenObj.unListenStartStopServer && listenObj.unListenStartStopServer();
		logsTimer && clearInterval(logsTimer);
		serverLogsTimer && clearInterval(serverLogsTimer);
		cidrTimer && clearInterval(cidrTimer);
		stopPreventSleep();
		// unListenStorage && unListenStorage();
	});

	const getArgs = async () => {
		// console.error(config.proxyNetworks);
		const args = [];
		if (mainStore.configStartEnable) {
			if (mainStore.configPath) {
				const isExists = await exists(mainStore.configPath, { baseDir: BaseDirectory.Resource });
				if (isExists) {
					const resourceDir = await getResourceDir();
					const configPath = await join(resourceDir, mainStore.configPath);
					args.push("-c", configPath);
					if (mainStore.multiNetworkMode && activeNetworkId.value) {
						args.push("--instance-name", activeNetworkId.value);
						const networkDeviceName = getNetworkDeviceName();
						if (mainStore.config.devName && networkDeviceName) args.push("--dev-name", networkDeviceName);
					}
					return args;
				} else {
					const appWindow = getCurrentWindow();
					const isVisible = await appWindow.isVisible();
					if (!isVisible) {
						await appWindow.show();
						await appWindow.setFocus();
					}
					mainStore.configPath = "";
					ElMessage.error(`配置文件不存在 请重新选择`);
					await handleStartCommand("toml"); // 配置文件不存在，显示配置文件弹窗
					return [];
				}
			} else {
				ElMessage.warning(`配置文件不存在 请选择`);
				await handleStartCommand("toml"); // 配置文件不存在，显示配置文件弹窗
				return [];
			}
		}
		if (mainStore.config.serverUrl?.length <= 0) {
			ElMessage.warning(`请至少选择一个服务器`);
			return [];
		}
		// 		lodash-es 如何将两个数组的值混合  比如["tcp","udp"] [1,2]
		// 混合后["tcp1","tcp2","udp1","udp2"]
		if (mainStore.config.protocol?.length <= 0) {
			ElMessage.warning(`请至少选择一个协议`);
			return [];
		}
		if (mainStore.config.dhcp) {
			args.push("-d");
		}
		if (mainStore.config.hostname) {
			args.push("--hostname", mainStore.config.hostname);
		}
		if (mainStore.config.networkName) {
			args.push("--network-name", mainStore.config.networkName);
		}
		if (mainStore.config.networkPassword) {
			args.push("--network-secret", mainStore.config.networkPassword);
		}
		if (mainStore.config.ipv4 && !mainStore.config.dhcp) {
			args.push("--ipv4", mainStore.config.ipv4.trim());
		}
		if (mainStore.config.serverUrl) {
			const formatUrlArr = mainStore.config.serverUrl.map((url: string) => url.replace(/\\/g, "/"));
			args.push("--peers", ...mixedArray(mainStore.config.protocol, formatUrlArr, "://"));
		}
		if (mainStore.config.enableCustomProtocol) {
			const includes = mainStore.config.protocol.includes(mainStore.config.customProtocol);
			if (includes) {
				args.push("--default-protocol", mainStore.config.customProtocol);
			}
		}
		if (mainStore.config.disbleP2p) {
			args.push("--disable-p2p");
		}
		if (mainStore.config.disableIpv6) {
			args.push("--disable-ipv6", "true");
		}
		if (mainStore.config.disbleListenner) {
			args.push("--no-listener");
		} else {
			// 加入者不再手动填写监听地址，0 让内核为每次启动选择可用端口。
			args.push("-l", "0");
		}
		if (mainStore.multiNetworkMode && activeNetworkId.value) {
			args.push("--instance-name", activeNetworkId.value);
		}
		if (mainStore.cidrEnable && mainStore.config.proxyNetworks) {
			let formatProxyNetworks = mainStore.config.proxyNetworks.trim().split("\n");
			const newformatProxyNetworks = formatProxyNetworks
				.map(el => el.trim())
				.filter(cidr => {
					return /^\d+\.\d+\.\d+\.\d+\/\d+$/g.test(cidr);
				});
			if (newformatProxyNetworks.length > 0) {
				for(const cidr of newformatProxyNetworks) {
					args.push("-n", cidr);
				}
			}
			mainStore.config.proxyNetworks = formatProxyNetworks.join("\n");
		}
		if (mainStore.config.disableEncryption) {
			args.push("--disable-encryption", "true");
		}
		if (mainStore.config.multiThread) {
			args.push("--multi-thread", "true");
		}
		if (mainStore.config.enablExitNode) {
			args.push("--enable-exit-node", "true");
		}
		if (mainStore.config.noTun) {
			args.push("--no-tun", "true");
		}
		if (mainStore.config.latencyfirst) {
			args.push("--latency-first", "true");
		}
		if (mainStore.config.useSmoltcp) {
			args.push("--use-smoltcp", "true");
		}
		if (mainStore.config.disableUdpHolePunching) {
			args.push("--disable-udp-hole-punching", "true");
		}
		if (mainStore.config.relayAllPeerrpc) {
			args.push("--relay-all-peer-rpc", "true");
		}
		if (mainStore.config.saveErrorLog) {
			args.push("--file-log-level", mainStore.config.logLevel, "--file-log-dir", import.meta.env.VITE_LOG_PATH);
		}
		const networkDeviceName = getNetworkDeviceName();
		if (mainStore.config.devName && networkDeviceName) {
			args.push("--dev-name", networkDeviceName);
		}
		if (mainStore.config.compression && mainStore.config.compression != "none") {
			args.push("--compression", mainStore.config.compression);
		}
		if (mainStore.config.enableKcpProxy) {
			args.push("--enable-kcp-proxy", "true");
		}
		if (mainStore.config.disableKcpInput) {
			args.push("--disable-kcp-input", "true");
		}
		if (mainStore.config.enableQuicProxy) {
			args.push("--enable-quic-proxy", "true");
		}
		if (mainStore.config.disableQuicInput) {
			args.push("--disable-quic-input", "true");
		}
		if (mainStore.config.enableUdpBroadcastRelay) {
			args.push("--enable-udp-broadcast-relay", "true");
		}
		if (!mainStore.config.enableUpnp) {
			args.push("--disable-upnp", "true");
		}
		if (mainStore.config.ipv6PublicAddrProvider) {
			args.push("--ipv6-public-addr-provider", "true");
		}
		if (mainStore.config.ipv6PublicAddrAuto) {
			args.push("--ipv6-public-addr-auto", "true");
		}
		if (mainStore.config.disableRelayData) {
			args.push("--disable-relay-data", "true");
		}
		if (mainStore.config.bindDeviceEnable) {
			args.push("--bind-device", "true");
		}
		if (mainStore.proxyForwardBySystem) {
			args.push("--proxy-forward-by-system", "true");
		}
		if (mainStore.config.acceptDNS) {
			args.push("--accept-dns", "true");
		}
		if (mainStore.config.enablePortForward) {
			let formatPortForward = mainStore.config.portForwardData.trim().split("\n");
			const newformatPortForward = formatPortForward.map(el => el.trim()).filter(el => el);
			if (newformatPortForward.length > 0) {
				newformatPortForward.map(el => {
					args.push("--port-forward", el);
				});
			}
		}
		if (mainStore.config.privateMode) {
			args.push("--private-mode", "true");
		}
		if (mainStore.config.ipv6 && !mainStore.config.disableIpv6) {
			args.push("--ipv6", mainStore.config.ipv6.trim());
		}
		const tcpWhitelist = mainStore.config.tcpWhitelist.trim();
		if (mainStore.config.tcpWhitelistEnable && tcpWhitelist) {
			args.push("--tcp-whitelist", tcpWhitelist);
		}
		const udpWhitelist = mainStore.config.udpWhitelist.trim();
		if (mainStore.config.udpWhitelistEnable && udpWhitelist) {
			args.push("--udp-whitelist", udpWhitelist);
		}
		return args;
	};

	const ipReset = async () => {
		data.isSuccessGetIp = false;
		if (mainStore.config.dhcp) {
			mainStore.config.ipv4 = "";
		}
		await setTrayRunState(tray, false);
		await setTrayTooltip(tray);
	};

	const reset = async () => {
		const memberDialog = await getAllWebviewWindows();
		const memberDialogs = memberDialog.filter(item => item.label === "member");
		if (memberDialogs && memberDialogs.length > 0) {
			data.memberVisible = false;
			for (const memberDialog of memberDialogs) {
				const isVisible = await memberDialog.isVisible();
				if (isVisible) {
					await memberDialog.destroy();
				}
			}
		}
		await stopNetwork(activeNetworkId.value);
	};

	const handleConnection = async () => {
		if (networkRuntimes[activeNetworkId.value]?.status === "starting" || networkRuntimes[activeNetworkId.value]?.status === "running") {
			await reset();
			return;
		}
		await startActiveNetwork();
	};

	//configStart
	const handleStartCommand = async (command: string | number | object) => {
		if (command === "toml") {
			configStart.visible = true;
			const path = import.meta.env.VITE_CONFIG_PATH;
			const isExists = await exists(path, { baseDir: BaseDirectory.Resource });
			if (!isExists) {
				mainStore.configStartEnable = false;
				mainStore.configPath = "";
				try {
					await mkdir(path, { baseDir: BaseDirectory.Resource, recursive: true });
				} catch (err) {
					console.error(err);
					return;
				}
			}
			const entries = await readDir(path, { baseDir: BaseDirectory.Resource });
			configStart.list = entries
				.filter(item => {
					const nameLower = item.name.toLowerCase();
					return item.isFile && (nameLower.endsWith(".toml") || nameLower.endsWith(".yaml"));
				})
				.map(item => ({
					name: item.name,
					path: `${path}${item.name}`
				})) as any;
		}
		if (command === "share_config") {
			try {
				const {
					protocol,
					serverUrl,
					networkName,
					networkPassword,
					dhcp,
					disableIpv6,
					disbleP2p,
					enableCustomProtocol,
					customProtocol,
					disbleListenner,
					port,
					enableCustomListener,
					customListenerData,
					devName,
					devNameValue,
					disableEncryption,
					multiThread,
					latencyfirst,
					disableUdpHolePunching,
					relayAllPeerrpc,
					compression,
					enableKcpProxy,
					disableKcpInput,
					enableQuicProxy,
					disableQuicInput,
					privateMode
				} = mainStore.config;
				const WT = btoa(
					encodeURIComponent(
						JSON.stringify({
							config: {
								protocol,
								serverUrl,
								networkName,
								networkPassword,
								dhcp,
								disableIpv6,
								disbleP2p,
								enableCustomProtocol,
								customProtocol,
								disbleListenner,
								port,
								enableCustomListener,
								customListenerData,
								devName,
								devNameValue,
								disableEncryption,
								multiThread,
								latencyfirst,
								disableUdpHolePunching,
								relayAllPeerrpc,
								compression,
								enableKcpProxy,
								disableKcpInput,
								enableQuicProxy,
								disableQuicInput,
								privateMode
							}
						})
					)
				);
				await writeText(WT);
				await ElConfirmPrimary(
					`{action} 虚拟网IP，主机名，子网代理，为子网代理启用smoltcp堆栈，开机自启，软件启动自动联机，出口节点，不生成Tun网卡，错误日志相关配置`,
					"提示",
					{
						confirmButtonText: "知道了",
						showCancelButton: false,
						action: "不会分享"
					}
				);
				ElMessage.success("配置已复制");
			} catch (err) {
				console.error(err);
				ElMessage.error("分享失败");
			}
		}
		if (command === "import_config") {
			importConfigData.data = "";
			importConfigData.visible = true;
		}
		if (command === "create_server") {
			await handleShowServerDialog();
		}
		if (command === "cidr") {
			await handleShowCidrDialog();
		}
		if (command === "config_admin") {
			configAdminData.visible = true;
			const path = import.meta.env.VITE_CONFIG_ADMIN_PATH;
			const isExists = await exists(path, { baseDir: BaseDirectory.Resource });
			if (!isExists) {
				try {
					await mkdir(path, { baseDir: BaseDirectory.Resource, recursive: true });
				} catch (err) {
					console.error(err);
					return;
				}
			}
			const entries = await readDir(path, { baseDir: BaseDirectory.Resource });
			configAdminData.list = entries
				.filter(item => item.isFile)
				.map(item => ({
					name: item.name,
					path: `${path}${item.name}`
				})) as any;
		}
		if (command === "save_config_admin") {
			const config = btoa(encodeURIComponent(JSON.stringify(mainStore.$state)));
			const [error, { value = "" } = {}] = await ATJ(
				ElMessageBox.prompt("请输入配置的存储名", "提示", {
					confirmButtonText: "保存",
					cancelButtonText: "取消",
					inputPlaceholder: "请输入2个字以上的存储名",
					closeOnPressEscape: false,
					closeOnClickModal: false,
					inputValidator: (value: string) => {
						const result = isValidWindowsFileName(value);
						if (result) {
							return true;
						}
						return "文件名不合法";
					}
				})
			);
			if (!error) {
				const dir = import.meta.env.VITE_CONFIG_ADMIN_PATH;
				const filePath = `${dir}${value}`;
				const isExistsDir = await exists(dir, { baseDir: BaseDirectory.Resource });
				if (!isExistsDir) {
					try {
						await mkdir(dir, { baseDir: BaseDirectory.Resource, recursive: true });
					} catch (err) {
						console.error(err);
						return;
					}
				}
				const isExists = await exists(filePath, { baseDir: BaseDirectory.Resource });
				let allowWrite = true;
				if (isExists) {
					const [err] = await ElConfirmPrimary("配置名已存在，是否覆盖?", "提示", {
						confirmButtonText: "确定",
						cancelButtonText: "取消"
					});
					if (err) {
						allowWrite = false;
					}
				}
				if (allowWrite) {
					let encoder = new TextEncoder();
					let data = encoder.encode(config);
					// console.log(filePath, data);
					await writeFile(filePath, data, { baseDir: BaseDirectory.Resource });
					ElMessage.success("保存成功");
				}
			}
		}

		if (command === "game_start_config") {
			await etWindows(
				"gameList",
				{
					title: "本地游戏列表",
					width: 800,
					height: 400,
					minWidth: 800,
					minHeight: 400,
					resizable: true,
					url: "#/gameList"
				},
				(_, appWindow) => {
					data.gameListVisible = true;
				},
				() => {
					data.gameListVisible = false;
				}
			);
		}

		if (command === "reconnect") {
			handleReconnect();
		}
	};

	const handleReconnect = async () => {
		if (activeNetworkRunning.value) {
			ElMessage.info({
				message: "正在重新联机...",
				duration: 2200
			});
			await handleConnection();
			setTimeout(() => {
				handleConnection();
			}, 2000);
		} else {
			handleConnection();
		}
	};

	const handleDeleteAdminConfig = async () => {
		const path = configAdminData.fileName;
		if (!path) return ElMessage.warning("请选择配置");
		const [err] = await ElConfirmDanger("确定{action}选中的配置吗?", "提示", {
			confirmButtonText: "确定",
			cancelButtonText: "取消",
			action: "删除"
		});
		if (err) return;
		try {
			await removeFile(path, { baseDir: BaseDirectory.Resource });
			ElMessage.success("删除成功");
			configAdminData.fileName = "";
			await handleStartCommand("config_admin");
		} catch (err) {
			ElMessage.error("删除配置失败");
			console.log(err);
		}
	};

	const handleExchangeAdminConfig = async () => {
		const path = configAdminData.fileName;
		if (!path) return ElMessage.warning("请选择配置");
		// import.meta.env.VITE_CONFIG_ADMIN_PATH
		const [err] = await ElConfirmPrimary("会覆盖当前配置,确定切换吗?");
		if (err) return;
		const base64U8Arrray = await readFile(path, { baseDir: BaseDirectory.Resource });
		const decoder = new TextDecoder("utf-8");
		try {
			if (activeNetworkRunning.value) {
				ElMessage.warning("停止联机..");
				await reset();
			}
			const json: typeof mainStore.$state = JSON.parse(decodeURIComponent(atob(decoder.decode(base64U8Arrray))));
			mainStore.$patch(json);
			ElMessage.success("切换成功");
			configAdminData.visible = false;
		} catch (err) {
			ElMessage.error("读取配置失败");
			console.log(err);
		}
	};

	const handleStartImport = async () => {
		const [err] = await ElConfirmPrimary("确定导入?", "提示", {
			confirmButtonText: "确定",
			cancelButtonText: "取消"
		});
		if (!err) {
			const payload = JSON.parse(decodeURIComponent(atob(importConfigData.data)));
			payload.config.serverUrl = Array.isArray(payload?.config?.serverUrl)
				? payload?.config?.serverUrl
				: typeof payload?.config?.serverUrl == "string"
					? [payload?.config?.serverUrl.split(",")]
					: typeof mainStore.config.serverUrl == "string"
						? [mainStore.config.serverUrl]
						: [];
			mainStore.$patch({
				config: {
					...mainStore.config,
					...payload.config
				}
			});
			ElMessage.success("导入成功");
			importConfigData.visible = false;
			mainStore.basePeers = uniq([...(mainStore.config.serverUrl || []), ...mainStore.basePeers].filter(el => el.trim()));
		} else {
			console.error(err);
			if (err !== "cancel") {
				ElMessage.error("导入失败");
			}
		}
	};

	const initConfigDir = async () => {
		const path = import.meta.env.VITE_CONFIG_PATH;
		const isExists = await exists(path, { baseDir: BaseDirectory.Resource });
		if (!isExists) {
			mainStore.configStartEnable = false;
			mainStore.configPath = "";
			try {
				await mkdir(path, { baseDir: BaseDirectory.Resource });
			} catch (err) {
				console.error(err);
			}
		}
	};

	const openConfigDir = async () => {
		const resourceDir = await getResourceDir();
		const configPath = await join(resourceDir, import.meta.env.VITE_CONFIG_PATH);
		// console.error(configPath);
		await Command.create("explorer", [configPath]).execute();
	};
	const openConfigAdminDir = async () => {
		const resourceDir = await getResourceDir();
		const configPath = await join(resourceDir, import.meta.env.VITE_CONFIG_ADMIN_PATH);
		// console.error(configPath);
		await Command.create("explorer", [configPath]).execute();
	};

	const handleShowMemberDialog = async () => {
		if (!activeNetworkRunning.value) {
			return ElMessage.warning("请先启动联机");
		}
		localStorage.setItem(
			"easytier.active-network-runtime",
			JSON.stringify({ networkId: activeNetworkId.value, rpcPort: networkRuntimes[activeNetworkId.value]?.rpcPort || 0 })
		);
		// if (!mainStore.config.ipv4) {
		// 	return ElMessage.warning("请等待获取IP");
		// }

		await etWindows(
			"member",
			{
				title: "成员列表",
				width: 875,
				height: 380,
				url: "#/member"
			},
			() => {
				data.memberVisible = true;
			},
			() => {
				data.memberVisible = false;
			}
		);
	};

	const handleShowLogDialog = async () => {
		await etWindows(
			"log",
			{
				title: "联机日志",
				width: 600,
				height: 380,
				resizable: false,
				url: "#/log"
			},
			(_, appWindow) => {
				data.logVisible = true;
				logsTimer && clearInterval(logsTimer);
				logsTimer = setInterval(() => {
					appWindow.emitTo({ kind: "WebviewWindow", label: "log" }, "logs", data.log);
				}, 650);
			},
			() => {
				logsTimer && clearInterval(logsTimer);
				data.logVisible = false;
			}
		);
	};

	const handleShowCidrDialog = async () => {
		localStorage.setItem(
			"easytier.active-network-runtime",
			JSON.stringify({ networkId: activeNetworkId.value, rpcPort: networkRuntimes[activeNetworkId.value]?.rpcPort || 0 })
		);
		await etWindows(
			"cidr",
			{
				title: "子网代理",
				width: 600,
				height: 380,
				resizable: false,
				url: "#/cidr"
			},
			(_, appWindow) => {
				data.cidrVisible = true;
				cidrTimer && clearInterval(cidrTimer);
				cidrTimer = setInterval(() => {
				appWindow.emitTo({ kind: "WebviewWindow", label: "cidr" }, "route", activeNetworkRunning.value);
				}, 650);
			},
			() => {
				cidrTimer && clearInterval(cidrTimer);
				data.cidrVisible = false;
			}
		);
	};

	const handleShowAdvanceDialog = async () => {
		saveActiveProfile();
		await etWindows(
			"advance",
			{
				title: "高级选项",
				width: 600,
				height: 380,
				resizable: false,
				url: "#/advance"
			},
			(_, appWindow) => {
				data.advanceVisible = true;
			},
			() => {
				data.advanceVisible = false;
			}
		);
	};

	const handleShowToolDialog = async () => {
		await etWindows(
			"tool",
			{
				title: "增强工具",
				width: 460,
				height: 480,
				resizable: true,
				url: "#/tool"
			},
			(_, appWindow) => {
				data.toolVisible = true;
			},
			() => {
				data.toolVisible = false;
			}
		);
	};

	const handleShowServerDialog = async () => {
		await etWindows(
			"server",
			{
				title: "自建服务器",
				minWidth: 550,
				minHeight: 460,
				width: 550,
				height: 460,
				resizable: true,
				url: "#/server"
			},
			(_, appWindow) => {
				data.serverVisible = true;
				serverLogsTimer && clearInterval(serverLogsTimer);
				serverLogsTimer = setInterval(() => {
					appWindow.emitTo({ kind: "WebviewWindow", label: "server" }, "server_logs", {
						log: data.serverLog,
						threadId: listenObj.server_thread_id.value
					});
				}, 650);
			},
			() => {
				serverLogsTimer && clearInterval(serverLogsTimer);
				data.serverVisible = false;
			}
		);
	};

	const storageDialog = async () => {
		await etWindows(
			"storage-listener",
			{
				title: "存储监听",
				minWidth: 0,
				minHeight: 0,
				width: 0,
				height: 0,
				x: 9999,
				y: 9999,
				resizable: false,
				transparent: true,
				hiddenTitle: true,
				alwaysOnBottom: true,
				visible: false,
				url: "#/storage-listener"
			},
			dialog => {
				dialog.hide();
			}
		);
	};
</script>
