import {paths} from './config/brand.mjs'
if([paths.home,paths.map].includes(location.pathname))void import('./landing/Landing')
else void import('./main')

