"""Blender 4.3: build original, metre-scale character parts for the Galli rigs."""
import bpy
from math import sin,cos,pi,exp
from pathlib import Path
from shutil import copyfile
from mathutils import Vector

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
verts, faces, colors = [], [], []
mat=bpy.data.materials.new('Cloth and skin')
mat.use_nodes=True
nodes=mat.node_tree.nodes
rgb=nodes.new('ShaderNodeVertexColor')
rgb.layer_name='Color'
shader=nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value=.78
mat.node_tree.links.new(rgb.outputs[0],shader.inputs['Base Color'])

def finish(name):
    data=bpy.data.meshes.new(name)
    data.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    data.materials.append(mat)
    for p in data.polygons:p.use_smooth=True
    attr=data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    for item,(color,light) in zip(attr.data,colors):
        item.color_srgb=tuple(min(1,light*((color>>shift)&255)/255) for shift in [16,8,0])+(1,)
    bpy.context.collection.objects.link(bpy.data.objects.new(name,data))
    verts.clear();colors.clear();faces.clear()

def rings(rows,n,color,shape=None):
    start=len(verts)
    for j,(y,w,d,z) in enumerate(rows):
        for i in range(n):
            a=i*2*pi/n
            x=w*sin(a)
            p=(x,y,z+d*cos(a),1)
            if shape:p=shape(*p[:3],a,j)
            verts.append(p[:3]);colors.append((color,p[3]))
            if j:
                k=start+j*n+i
                l=start+j*n+(i+1)%n
                faces.append((k-n,l-n,l,k))
    faces.append(tuple(reversed(range(start,start+n))))
    faces.append(tuple(range(len(verts)-n,len(verts))))

def oval(c,x,y,z,w,h,d,tilt=0,n=12,m=7):
    rows=[]
    for i in range(m+1):
        a=(i/m-.5)*3.12
        rows.append((h*sin(a),w*cos(a),d*cos(a),z))
    rings(rows,n,c,lambda u,v,b,a,j:(x+u*cos(tilt)-v*sin(tilt),y+u*sin(tilt)+v*cos(tilt),b,.86+.15*j/m))

def line(color,points,r):
    start=len(verts)
    for j,v in enumerate(points):
        axis=(Vector(points[min(j+1,len(points)-1)])-Vector(points[max(j-1,0)])).normalized()
        p=axis.cross(Vector((0,0,1))).normalized()
        q=axis.cross(p)
        for i in range(6):
            a=i*pi/3
            verts.append(Vector(v)+r*(cos(a)*p+sin(a)*q))
            colors.append((color,1))
            if j:
                k=start+j*6+i;l=start+j*6+(i+1)%6
                faces.append((k-6,l-6,l,k))

for style,skin in enumerate([0xbf815e,0x9f6245,0xd49a70]):
    hair=[0x211a1c,0x241916,0x33211d][style]
    def sculpt(x,y,z,a,j):
        def bulge(cx,cy,w,h):
            return exp(-((abs(x)-cx)/w)**2-((y-cy)/h)**2)*max(0,cos(a))
        sockets=bulge(.037,.009,.024,.015)
        nose=bulge(0,-.011,.013,.033)
        cheek=bulge(.047,-.018,.03,.022)
        chin=bulge(0,-.088,.035,.016)
        z+=.022*nose+.009*cheek-.012*sockets+.005*chin+.005*bulge(.038,.03,.036,.011)
        return x*(1-.05*style),y,z,1-.24*sockets-.05*cheek-.13*bulge(.026,-.069,.05,.028)
    rings([(-.109,.022,.029,.047),(-.102,.043,.049,.033),(-.089,.059,.064,.021),
           (-.073,.07,.078,.008),(-.055,.076,.087,.002),(-.043,.079,.091,0),
           (-.033,.083,.094,-.001),(-.025,.086,.096,-.002),(-.018,.087,.098,-.003),
           (-.006,.089,.1,-.004),(.009,.089,.102,-.005),(.022,.09,.103,-.006),
           (.032,.092,.104,-.007),(.051,.092,.104,-.01),(.076,.088,.098,-.012),
           (.098,.076,.08,-.012),(.12,.047,.052,-.012),(.127,.018,.025,-.01)],40,skin,sculpt)
    oval(skin,0,-.025,.108,.011,.009,.009)
    for s in (-1,1):
        x=s*(.036-style*.0015)
        oval(skin,s*(.087-style*.004),-.012,-.005,.014,.028,.016)
        oval(0x8f4937,s*(.092-style*.004),-.011,.004,.008,.016,.009)
        oval(0xeee1ce,x,.008,.082,.016,.0065,.006,n=14)
        oval(0x362422,x,.008,.088,.006,.006,.002)
        oval(0xffeee2,x-.002,.01,.090,.0014,.0014,.001,n=6,m=4)
        line(hair,[(x-s*.016,.009,.086),(x,.015,.087),(x+s*.015,.011,.078)],.0016)
        line(hair,[(x-s*.018,.025,.099),(x,.03,.095),(x+s*.023,.025,.082)],.0033)
        oval(skin,.01*s,-.03,.1,.007,.005,.008)
        oval(0x623829,.009*s,-.034,.109,.004,.002,.002,n=8,m=4)
    oval(0xa55349,0,-.055,.09,.025,.006,.005)
    line(0x653030,[(-.025,-.052,.09),(0,-.055,.095),(.025,-.052,.09)],.0015)
    if style==0:
        for s in (-1,1):
            oval(0x5d392b,s*.012,-.045,.093,.014,.002,.002,-.17*s)
    finish('Face'+str(style))
    for side in (-1,1):
        oval(skin,side*(.036-style*.0015),.009,.087,.019,.009,.006)
    finish('Lids'+str(style))
    def cap(x,y,z,a,j):
        f=(1-j/8)**1.8
        return x,y+f*(.068*cos(a)+.009*sin(3*a)),z,.94+.06*cos(7*a)
    rings([(-.008,.095,.107,-.011),(.02,.098,.112,-.01),(.047,.1,.115,-.012),(.072,.096,.111,-.017),(.098,.089,.104,-.018),(.123,.074,.085,-.02),(.137,.053,.068,-.02),(.145,.032,.042,-.02),(.149,.01,.012,-.02)],32,hair,cap)
    if style==1:
        oval(hair,0,.036,-.13,.063,.06,.058)
        oval(hair,0,-.065,-.103,.084,.102,.04)
    else:
        for i in range(9):
            x=(i-4)*.018
            oval(0x302321 if i%2 else hair,x,.101-.022*(x/.075)**2,.062-.029*(x/.075)**2,.031,.049,.041,-.77 if not style else .52,n=10)
    # Fine swept ridges break up the silhouette at the hairline.
    for i in range(13):
        x=(i-6)*.01
        z=.107-.03*(x/.066)**2
        line(0x473027 if i%3 else 0x392822,[(x,.079-.009*cos(i),z-.005),(x+.007,.097,z),(x+.015,.119,z-.012),(x+.018,.131,z-.037)],.0015)
    finish('Hair'+str(style))

# Cotton overshirt with a raised collar, ribbed hem, zip and welt pockets.
def crease(x,y,z,a,j):
    fold=sin(46*y+sin(a*3)+x*11)
    return x,y,z+.005*fold*cos(a),.89+.08*fold+.03*cos(8*a)
rings([(-.072,.168,.13,.012),(-.044,.179,.139,.012),(-.02,.19,.143,.012),
       (.012,.177,.14,.012),(.05,.186,.141,.012),(.082,.175,.134,.012),
       (.131,.18,.134,.012),(.19,.184,.14,.012),(.26,.193,.149,.013),
       (.308,.207,.143,.012),(.365,.219,.122,.009),(.398,.185,.109,.006),
       (.427,.103,.084,.006)],24,0x748ba0,crease)
finish('Jacket')
rings([(.381,.159,.118,0),(.41,.142,.113,0),(.441,.118,.105,0)],24,0x293649)
rings([(-.084,.17,.131,.01),(-.05,.175,.135,.01)],24,0x243246)
line(0xd6b998,[(0,-.077,.151),(0,.05,.163),(0,.18,.159),(0,.275,.17),(0,.39,.137),(0,.423,.101)],.004)
for s in (-1,1):
    line(0x273844,[(s*.082,.016,.143),(s*.138,.124,.111)],.009)
    line(0xd8c9aa,[(s*.041,.303,.158),(s*.111,.303,.139),(s*.161,.303,.111)],.005)
finish('Trim')
# Layered knit neck warmer with a ribbed upper edge.
def knit(x,y,z,a,j):
    return x,y+.014*sin(a+.3)+.008*cos(2*a),z,.88+.07*cos(a*22)+.04*cos(j*3)
rings([(-.09,.157,.135,0),(-.069,.169,.146,0),(-.05,.159,.14,0),
       (-.036,.162,.137,0),(-.012,.147,.123,0),(.005,.139,.115,0),
       (.015,.13,.106,0),(.023,.111,.091,0),(.014,.059,.059,0)],48,0x36404b,knit)
finish('Cowl')
root=Path(__file__).resolve().parent
out=root/'people.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=False,export_yup=True)
copyfile(out,root/'yatra-web/public/ride/people.glb')
