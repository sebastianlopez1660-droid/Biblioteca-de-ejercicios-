import json,build_body as B
v,n,f=B.build_mesh(B.hand_fist_shape(),0.0011,target_tris=9000,label='fist')
for e in ('/home/user/prog2/motor','/home/user/prog/motor-videos-3d'):
    b=json.load(open(e+'/body.json'));S=b['segments']
    S['handfist_L']=B.pack(v,n,f,dict(origin=list(B.J['wrist_L']),heads=[]))
    S['handfist_R']=B.pack(*B.mirror_mesh(v,n,f),dict(origin=list(B.J['wrist_R']),heads=[]))
    json.dump(b,open(e+'/body.json','w'))
