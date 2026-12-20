import mongoose from 'mongoose';
const eventSchema = new mongoose.Schema({type:{type:String,required:true},message:{type:String,required:true},actor:{type:String,default:'System'},createdAt:{type:Date,default:Date.now}},{_id:false});
const incidentSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true,maxlength:140},
  description:{type:String,trim:true,maxlength:2000,default:''},
  service:{type:mongoose.Schema.Types.ObjectId,ref:'Service',required:true},
  severity:{type:String,enum:['critical','high','medium','low'],default:'medium'},
  status:{type:String,enum:['open','investigating','monitoring','resolved'],default:'open'},
  assignee:{type:String,trim:true,default:'Unassigned'},
  source:{type:String,enum:['manual','simulator'],default:'manual'},
  events:{type:[eventSchema],default:[]},
  resolvedAt:{type:Date,default:null},
  createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
incidentSchema.index({createdBy:1,status:1,createdAt:-1});
export default mongoose.model('Incident',incidentSchema);
