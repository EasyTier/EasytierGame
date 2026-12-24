import { BaseDirectory, mkdir, writeTextFile } from "@tauri-apps/plugin-fs";
import useMainStore from "@/stores/index";
import { ElMessage } from "element-plus";
import { uniq, intersection, isNil } from "lodash-es";
import { bounce } from "~/utils";

const b = bounce(600);
export type ConfigServerUrlType = Array<string>;

export const updateConfigJsonBounce = (configJsonSeverUrl?: ConfigServerUrlType | null) => {
	b(async () => {
		const mainStore = useMainStore();
		if (mainStore.createConfigInEasytier) {
			await updateConfigJson(configJsonSeverUrl);
		}
	});
};

const buildConfigJson = (config: Record<string, any>, configServerUrl: ConfigServerUrlType, basePeers: string[]) => {
	const {
		proxyNetworks,
		autoStart,
		connectAfterStart,
		enablePreventSleep,
		enableNetCardMetric,
		netCardMetricValue,
		saveErrorLog,
		serverUrl,
		enableCustomListener,
		customListenerData,
		bindDeviceEnable,
		acceptDNS,
		enablePortForward,
		portForwardData,
		...otherConfig
	} = config;
	const sourceServerUrl = Array.isArray(serverUrl) ? serverUrl : typeof serverUrl === "string" ? [serverUrl] : [];
	const sourceCustomListenerData = Array.isArray(customListenerData)
		? customListenerData
		: String(customListenerData || "").split("\n");
	const writeServerUrl = intersection(
		uniq([...sourceServerUrl, ...configServerUrl]).filter(Boolean),
		basePeers
	);

	return JSON.stringify(
		{
			serverUrl: writeServerUrl,
			enableCustomListener,
			customListenerData: sourceCustomListenerData,
			...otherConfig
		},
		null,
		4
	);
};

const writeConfigFile = async (
	path: string,
	config: Record<string, any>,
	configServerUrl: ConfigServerUrlType,
	basePeers: string[]
) => {
	await writeTextFile(path, buildConfigJson(config, configServerUrl, basePeers), { baseDir: BaseDirectory.Resource });
};

export const updateConfigJson = async (configJsonSeverUrl?: ConfigServerUrlType | null) => {
	const mainStore = useMainStore();
	const legacyPath = import.meta.env.VITE_CONFIG_FILE_NAME;
	if (isNil(configJsonSeverUrl)) {
		configJsonSeverUrl = [];
	}
	if(typeof(configJsonSeverUrl) == 'string') {
		configJsonSeverUrl = [configJsonSeverUrl];
	}
	configJsonSeverUrl = configJsonSeverUrl || [];
	try {
		await writeConfigFile(legacyPath, mainStore.config, configJsonSeverUrl, mainStore.basePeers);

		if (mainStore.multiNetworkMode || mainStore.networkProfiles.length > 1) {
			const networkConfigDir = "easytier/config/networks/";
			await mkdir(networkConfigDir, { baseDir: BaseDirectory.Resource, recursive: true });
			const index = [];
			for (const profile of mainStore.networkProfiles) {
				const fileName = `${profile.id}.json`;
				const profilePath = `${networkConfigDir}${fileName}`;
				const profileServerUrl = profile.id === mainStore.activeNetworkId ? configJsonSeverUrl : [];
				await writeConfigFile(profilePath, profile.config, profileServerUrl, mainStore.basePeers);
				index.push({ id: profile.id, name: profile.name, file: fileName });
			}
			await writeTextFile(`${networkConfigDir}index.json`, JSON.stringify(index, null, 4), { baseDir: BaseDirectory.Resource });
		}
	} catch (err) {
		console.error(err);
		ElMessage.error(`更新config.json失败`);
	}
};
