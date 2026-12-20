import mongoose from 'mongoose';
const serviceSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true,maxlength:100},
  environment:{type:String,enum:['Production','Staging','Development'],default:'Production'},
  owner:{type:String,required:true,trim:true,maxlength:80},
  endpoint:{type:String,trim:true,default:''},
  status:{type:String,enum:['healthy','degraded','down'],default:'healthy'},
  latencyMs:{type:Number,default:120,min:0,max:60000},
  uptime:{type:Number,default:99.9,min:0,max:100},
  lastCheckedAt:{type:Date,default:Date.now},
  createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
serviceSchema.index({createdBy:1,name:1},{unique:true});
export default mongoose.model('Service',serviceSchema);
