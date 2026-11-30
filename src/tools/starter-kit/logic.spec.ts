import {expect,it} from 'vitest'
import {parse} from 'postcss'
import {assemble,logic} from './logic'
it('produce módulos y un bundle deterministas para cada arquitectura y objetivo',()=>{for(const architecture of ['capas','smacss','mínima'] as const)for(const target of ['css','scss','tailwind4'] as const){const s={...logic.defaultState(),architecture,target,prefix:'aula'};const a=assemble(s);expect(a.errors).toEqual([]);expect(assemble(s).files).toEqual(a.files);expect(a.files['css/styles.css']).toContain('.aula-btn');expect(a.files['index.html']).toContain('class="aula-btn"');expect(()=>parse(a.files['css/styles.min.css'])).not.toThrow()}})
it('bloquea referencias sin resolver en una contribución',()=>{const p={id:'x',schemaVersion:1 as const,name:'x',points:[],contributions:[{tool:'shadow',layer:'utilities' as const,css:'.e{color:var(--ausente)}',state:{}}]};expect(assemble(logic.defaultState(),p).errors).toContain('Falta --ausente')})
