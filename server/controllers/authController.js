import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
const tokenFor=id=>jwt.sign({id},process.env.JWT_SECRET,{expiresIn:'12h'});
export async function register(req,res,next){try{
  const {name,email,password}=req.body;
  if(!name?.trim()||!email?.trim()||!password) return res.status(400).json({message:'Name, email and password are required'});
  if(password.length<8) return res.status(400).json({message:'Password must be at least 8 characters'});
  const normalized=email.toLowerCase().trim();
  if(await User.findOne({email:normalized})) return res.status(409).json({message:'An account with this email already exists'});
  const user=await User.create({name,email:normalized,password:await bcrypt.hash(password,12)});
  res.status(201).json({token:tokenFor(user._id),user:{id:user._id,name:user.name,email:user.email,role:user.role}});
}catch(e){next(e)}}
export async function login(req,res,next){try{
  const {email,password}=req.body;
  if(!email||!password) return res.status(400).json({message:'Email and password are required'});
  const user=await User.findOne({email:email.toLowerCase().trim()}).select('+password');
  if(!user||!(await bcrypt.compare(password,user.password))) return res.status(401).json({message:'Invalid email or password'});
  res.json({token:tokenFor(user._id),user:{id:user._id,name:user.name,email:user.email,role:user.role}});
}catch(e){next(e)}}
export function me(req,res){res.json({user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role}})}
