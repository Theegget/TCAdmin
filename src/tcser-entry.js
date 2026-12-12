import original from "./worker.js";
import {gatewayEnv} from "./tcser-db.js";
export * from "./worker.js";
export default {...original,fetch(request,env,ctx){return original.fetch(request,gatewayEnv(env),ctx);}};
