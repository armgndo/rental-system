# fresh database: admin + test data through the program itself
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from env import *;from hx import *
with P() as p:
    b=p.chromium.launch();er=[];g=page(b,er);print('seeded',g.evaluate("()=>__e('D').contracts.length"));b.close()
