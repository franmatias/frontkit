import {expect,it} from 'vitest'
import {condition,issues,logic,resolve,systems} from './logic'
import {analyze} from './analyze'
it('mantiene los umbrales fraccionarios y la herencia',()=>{const s=logic.defaultState();expect(issues(systems['Bootstrap 5'])).toEqual([]);expect(resolve(s.regions[0],s.points,'lg').source).toBe('md');expect(condition({name:'md',min:768,unit:'px'},{strategy:'desktop-first',syntax:'legacy'})).toBe('(max-width: 767.98px)')})
it('invierte intervalos sin perder el valor del límite',()=>{const css='.a{display:grid}@media(max-width:48em){.a{display:block}}';const result=analyze(css,'mobile');expect(result.warnings).toEqual([]);expect(result.output).toContain('(width > 768px)');expect(analyze(css.replace('display:block','margin:0'),'mobile').output).toContain('max-width')})
