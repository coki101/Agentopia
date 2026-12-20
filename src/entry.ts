import {paths} from './config/brand.mjs'
if(location.pathname===paths.city)void import('./capital/Capital')
else if([paths.home,paths.map].includes(location.pathname))void import('./landing/Landing')
else void import('./main')

