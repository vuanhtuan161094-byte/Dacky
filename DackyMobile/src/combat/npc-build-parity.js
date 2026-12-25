// Historical QA API; live adapter imports the dependency-injected core, not this wrapper.
import {createProductCombat,PRODUCT_POLICY} from './product-v13.js';
import {createNpcParityCore} from './npc-build-parity-core.js';
export function createNpcParityService(registry,options={}){return createNpcParityCore(registry,{...options,createProductCombat,PRODUCT_POLICY});}
