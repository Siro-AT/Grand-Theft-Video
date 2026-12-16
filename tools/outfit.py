"""Fit CC0 MakeHuman garments to the same neutral male used in makehuman.py."""
from pathlib import Path
import sys,json
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

src=Path(sys.argv[1])
v=np.array([l.split()[1:] for l in (src/'base.obj').read_text().splitlines() if l.startswith('v ')],float)
for l in (src/'caucasian-male-young.target').read_text().splitlines():
    if l.strip() and not l.startswith('#'):
        i,*a=l.split()
        v[int(i)]+=np.array(a,float)
v[:,1]-=v[:13380,1].min()
scale=1.805/v[:13380,1].max()
names=list(json.loads((src/'default.mhskel').read_text())['bones'])
weights=np.zeros((len(v),len(names)))
for name,pairs in json.loads((src/'default_weights.mhw').read_text())['weights'].items():
    for i,w in pairs:
        weights[i,names.index(name)]=w

def fit(name):
    obj=(src/(name+'.obj')).read_text()
    spec=(src/(name+'.mhclo')).read_text()
    assert 'CC0' in spec and 'CC0' in obj
    n=obj.count('\nv ')
    axis=np.zeros(3)
    for line in spec.splitlines():
        if '_scale ' in line:
            key,a,b,size=line.split()
            i='xyz'.index(key[0])
            axis[i]=abs(v[int(a),i]-v[int(b),i])/float(size)
    mapping=np.array([l.split() for l in spec.split('verts 0')[1].splitlines() if l[:1].isdigit()][:n],float)
    idx=mapping[:,:3].astype(int)
    mix=mapping[:,3:6]
    pos=(np.einsum('ij,ijk->ik',mix,v[idx])+mapping[:,6:]*axis)*scale*[-1,1,-1]
    w=np.einsum('ij,ijk->ik',mix,weights[idx])
    faces=[]; uvfaces=[]
    for line in obj.splitlines():
        if line.startswith('f '):
            face=[int(k.split('/')[0])-1 for k in line.split()[1:]]
            uv=[int(k.split("/")[1])-1 for k in line.split()[1:]]
            for j in range(2,len(face)):
                uvfaces.append([uv[0],uv[j-1],uv[j]])
                faces.append([face[0],face[j-1],face[j]])
    tri=np.array(faces)
    tri=np.array(uvfaces);n=tri.max()+1
    graph=coo_matrix((np.ones(len(tri)*3),(tri.flatten(),np.roll(tri,1,1).flatten())),shape=(n,n))
    count,labels=connected_components(graph,directed=False)
    labels=labels[tri[:,0]];tri=np.array(faces)
    return pos,w,tri,labels

suit=fit('male_casualsuit01')
shoes=fit('shoes05')

def export(fitted,materials,shoe=False):
    pos,w,tri,labels=fitted
    # Compute angle-independent contact darkening around seams.
    edges=np.vstack((tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]))
    adj=coo_matrix((np.ones(len(edges)),edges.T),shape=(len(pos),)*2).tocsr()
    adj=adj+adj.T
    normal=np.zeros_like(pos)
    a,b,c=pos[tri].transpose(1,0,2)
    for i in range(3):
        np.add.at(normal,tri[:,i],np.cross(b-a,c-a))
    normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-8)
    mean=(adj@pos)/np.maximum(adj.sum(1).A,1)
    shade=np.clip(1-65*np.sum((mean-pos)*normal,axis=1),.47,1.08)
    if shoe:
        w[:]=0
        for sign,suffix in [(-1,'.L'),(1,'.R')]:
            w[pos[:,0]*sign>0,names.index('foot'+suffix)]=1
    bones=np.argsort(-w,axis=1)[:,:4]
    factors=np.maximum(0,np.take_along_axis(w,bones,axis=1))
    factors/=factors.sum(1,keepdims=True)
    order=np.array(materials)[labels]
    groups=[tri[order==i].flatten().tolist() for i in range(max(order)+1)]
    return dict(pos=pos.round(5).flatten().tolist(),shade=shade.round(3).tolist(),groups=groups,
                skin=bones.flatten().tolist(),factors=factors.round(4).flatten().tolist())

Path('assets/outfit.json').write_text(json.dumps([export(suit,[1,0,2,2,0,0]),export(shoes,[0,0,1,1,2,2,2,2],True)],separators=(',',':'),allow_nan=False))
