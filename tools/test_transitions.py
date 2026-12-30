"""道路轉接檢查的合成案例。"""
import unittest
from check_transitions import Road, audit, junctions, overlaps
from verify_transitions import proof, node_proof
from road_transitions import expand, apply
import numpy as np


def line(key, points, t='J', w=9, lanes=2, **kw):
    return Road(key,t,key,points,w,lanes,**kw)


class Transitions(unittest.TestCase):
    def setUp(self):
        self.main = line('R0',[(0,0,0),(100,0,0)])

    def test_parallel_without_centerline_crossing(self):
        other = line('R1',[(0,7,0),(100,7,0)])
        self.assertEqual(audit([self.main,other])[0]['事件'],'未辨識轉接')

    def test_different_levels(self):
        self.assertFalse(audit([self.main,line('R1',[(50,-20,6),(50,20,6)])]))

    def test_slope(self):
        self.assertTrue(audit([self.main,line('R1',[(50,-20,-8),(50,20,8)])]))

    def test_endpoint_only(self):
        self.assertFalse(audit([self.main,line('R1',[(100,0,0),(200,0,0)])]))

    def test_trim(self):
        a = line('E0',[(0,0,0),(100,0,0)],'C')
        b = line('E1',[(50,0,0),(50,100,0)],'C')
        self.assertEqual(audit([a,b])[0]['結果'],'複查')
        b.trim = (5,0)
        self.assertEqual(audit([a,b])[0]['結果'],'有依據')

    def test_split(self):
        ramp = line('R1',[(45,3,0),(55,5,0),(90,25,0)],'R',5,1)
        self.assertEqual(audit([self.main,ramp])[0]['事件'],'匝道重疊')
        ramp.closed = (1,0)
        self.assertEqual(audit([self.main,ramp])[0]['事件'],'未辨識轉接')

    def test_changes(self):
        for width,ln,expected in [([12.5,9,9],[3,3,2],'有依據'),
                                  ([9,9,9],[2,2,3],'複查'),
                                  ([9,9,12.5],[2,2,3],'警示')]:
            r = line('R0',[(0,0,0),(60,0,0),(66,0,0)],w=width,lanes=ln)
            self.assertEqual(audit([r])[0]['結果'],expected)

    def test_far_taper(self):
        r = line('R0',[(0,0,0),(50,0,0),(95,0,0),(100,0,0)],
                 w=[12.5,9,9,9],lanes=[3,3,3,2])
        self.assertEqual(audit([r])[0]['結果'],'複查')

    def test_closed_loop(self):
        r = line('R0',[(0,0,0),(60,0,0),(50,60,0),(0,50,0),(0,0,0)])
        self.assertFalse(audit([r]))

    def test_self_crossing(self):
        r = line('R0',[(0,0,0),(60,60,0),(0,60,0),(60,0,0)])
        self.assertEqual(audit([r])[0]['事件'],'自身重疊')

    def test_type(self):
        m = dict(edges=[[0,1,'C',0,0,0,0],[1,2,'B',0,0,0,0]],
                 names=['測試'],nodes=[[0,0,0],[50,0,0],[100,0,0]])
        self.assertEqual(list(junctions(m))[0]['事件'],'共點換型')


    def test_clipping(self):
        a=line('E0',[(0,0,0),(100,0,0)],'A',10)
        b=line('E1',[(50,-50,0),(50,50,0)],'C',10)
        x=next(overlaps([a,b]))[2]
        mask=[45,-6,55,-6,55,6,45,6]
        m={'paintCuts':{'0':{'E1_0':mask}}}
        self.assertTrue(proof(m,a,b,x))
        mask[2]=51
        self.assertIsNone(proof(m,a,b,x))
        mask[2]=55
        mask[:]=[45,6,55,6,55,-6,45,-6]
        self.assertIsNone(proof(m,a,b,x))

    def test_join_direction(self):
        m={'paintJoins':{'0':[[0,100,1]]}}
        for pts,expected in [([(0,6,0),(100,6,0)],True),
                             ([(100,6,0),(0,6,0)],False),
                             ([(0,-6,0),(100,-6,0)],False)]:
            b=line('R1',pts)
            x=next(overlaps([self.main,b]))[2]
            self.assertEqual(bool(proof(m,self.main,b,x)),expected)

    def test_taper_only_expands(self):
        w=np.array([60,60,85,60,60])
        new=expand(w,np.array([5,5,5,5]),0,4,1)
        self.assertEqual(new.tolist(),[75,80,85,80,75])
        self.assertTrue(np.all(new>=w))

    def test_deck_gap_at_shared_node(self):
        m=dict(edges=[[0,1,'K',0,0,0,0],[1,2,'R',1,0,0,0]],
               names=['R0','R1'],nodes=[[0,0,0],[500,0,0],[1000,0,0]])
        main=line('R0',[(0,0,0),(50,0,0)],'K')
        for gap in (1.5,0):
            ramp=line('R1',[(50+gap,0,0),(100,0,0)],'R')
            row=next(junctions(m))
            why=node_proof(m,row,{'R0':[main],'R1':[ramp]})
            self.assertEqual(row['結果']=='警示',bool(gap))
            self.assertEqual(bool(why),not gap)

    def test_no_second_application(self):
        with self.assertRaises(ValueError):
            apply({'paintCuts':{}})


if __name__=='__main__':
    unittest.main()
