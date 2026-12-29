---
categories:
- Mathematics
# - Programming
# - Phase Field
# - Others
tags:
- Linear Algebra
- Group Theory
- Algebra
- Abstract Algebra
- Note
title: Matrices, Multiplication, and the Identity
description: A rather peculiar answer to a question…
date: 2026-11-21T17:00:00+08:00
image: /images/縁.jpg
imageObjectPosition: center 20%
math: true
comments: true
---

*If a square matrix $A$ satisfies $A=A^{-1}$, does it follow that $A=I$? Apparently not… WHY?*

*The header is the cover of an album I recently bought, 縁 by [Diao ye zong (RD-Sounds)](http://www.rd-sounds.com/). Today’s pick is the last track, **A Fantastic Story**. It’s bright and full of energy. Hope you like it~ (Every track on this album is good.)*

{{<music auto="https://music.163.com/#/song?id=2703923237" loop="none">}}

---

## A Curious Question and a Wrong Answer

One day my lovely friend [ClovertaTheTrilobita](https://cloverta.top/) posted a screenshot of a chat with an AI.

![The question about a matrix equal to its inverse](img/stupid_question.jpg){width="55%"}

I had an answer ready in a flash!

> From the standpoint of matrix algebra, yes, because the identity is unique. It’s not obvious, though. You have to prove it.

My friend was baffled. Then, just like that, out came a counterexample.

$$
A = (-1)
$$

Me, meanwhile…

![Oh no!!!](img/难道说.jpg)

Ruined. Absolutely ruined. In that instant I thought of $+$, of what a show-off I’d been, and of the lesson hammered into me countless times in school. If $x^2=1$, then $x = \plusmn 1$…

![I feel like someone’s pointing at me](img/乐.jpg){width="25%"}

I owe the entire nation an apology for that one… Anyway, that’s the funny little story I wanted to tell today. Nothing else to see here, folks~

But hang on! Why did the uniqueness of the identity spring to mind? Why does this work for *addition* but fail for *multiplication*? What’s so special about matrix multiplication?


## Matrices and Multiplication

Let’s pin down the question before going any further.

> [!QUESTION]
> Suppose a square matrix of order $n$, denoted by $A$, satisfies $A = A^{-1}$. Here $A^{-1}$ is the multiplicative inverse of $A$, so $A^2 = A A = I$, where $I$ is the identity matrix of order $n$. What can we say about $A$? Under what conditions does $A$ satisfy $A = I$?

I write $I$ instead of $E$ purely out of preference ($I$ stands for “identity”). You probably know all about square matrices, matrix multiplication, inverses, and identity matrices. Still, since our question is so… elementary, let’s revisit the definitions.

### Matrix Multiplication, Your First Noncommutative Product

Who wouldn’t want to grab a Chinese linear algebra textbook, flip straight to chapter two, and memorize the definition of matrix multiplication? Oh, the hardship! After the baptism of fire that was determinants in chapter one, memorizing one little definition should be easy. The rule is quite clear in component form.

> [!THM]Matrix Multiplication
> Given a matrix with $m$ rows and $n$ columns, denoted by $A$, and a matrix B with $n$ rows and $p$ columns, their product $AB = C$ has $m$ rows and $p$ columns. Its entries are defined by
>
> $$c_{ij} = \sum_k^n a_{ik}b_{kj}$$

Right away we see that we can’t multiply just any two matrices. The number of columns of the first must equal the number of rows of the second. Reversing the order might leave us without a product at all. What if we stick to square matrices of the same size? Does multiplication commute then? A quick counterexample settles that.

$$
A = \begin{pmatrix}
    1 & 0 \\
    0 & 0
\end{pmatrix}\;\;
B = \begin{pmatrix}
    0 & 0 \\
    1 & 0
\end{pmatrix}
$$

For these matrices, $AB = O$ while $BA = B$, where $O$ has a $0$ in every entry and goes by the name of the zero matrix. I made this example up on the spot. You can come up with plenty more. But where does this failure to commute come from? Is it just an artifact of that mysterious definition of multiplication?

To answer that, we need to know what matrices do in linear algebra. They represent linear maps.

### Matrices and Linear Maps

If you’ve read my [Linear Algebra Notes II](/en/posts/math_note/linear_algebra/la_2/), you already know that a matrix represents a linear map relative to bases of its domain and codomain. Fix a basis in each space and every vector gets a list of coordinates, usually written as a column vector. To construct the matrix, take each *basis vector* of the domain, apply the map, and express the result in the basis of the codomain.

Take this matrix, for example.

$$
A = \begin{pmatrix}
    1 & 3 & 5 \\
    0 & 7 & 4
\end{pmatrix}
$$

What does it tell us? Its domain is three-dimensional. Pick the vector $\vect{v} = {(1,2,3)}\t$. Its image has first coordinate $1+2\times 3+3\times 5 = 22$ and second coordinate $0+2\times 7+3\times 4 = 26$. Pick another vector and the same recipe applies.

More generally, take the three basis vectors $\vect{e}_1 = (1,0,0)\t,\vect{e}_2 = (0,1,0)\t,\vect{e}_3 = (0,0,1)\t$. The coordinates of their images in the target basis are $A(\vect{e}_1) = (1,0)\t, A(\vect{e}_2) = (3,7)\t, A(\vect{e}_3) = (5,4)\t$. A linear map preserves linear combinations. For our vector $\vect{v}$, we take exactly the same combination of $A(\vect{e}_1), A(\vect{e}_2), A(\vect{e}_3)$ in the codomain, giving $A(\vect{e}_1)+2A(\vect{e}_2)+3A(\vect{e}_3) = A(\vect{v}) = (22,26)\t$.

So once we’ve fixed bases everywhere, a matrix really is a linear map! What does that have to do with multiplication?

### Matrix Multiplication and Composition

If matrices are linear maps, the natural (and historically early) idea is to make matrix multiplication represent composition. Repeat the coordinate argument above for a composite map and the definition of matrix multiplication falls right out. That also explains why order matters. Composition itself generally fails to commute.

You’ve probably known since elementary math that changing the order of two functions can change the result. It goes back at least as far as this viral question on Douyin (probably).

$$ 10 - 3 * 3 = ? $$

Turn it into two functions, $f(x) = 10 - x$ and $g(x) = 3 * x$. Then $f(g(3)) = 10 - (3 * 3)$, whereas $g(f(3)) = (10 - 3) * 3$. We get completely different answers, $1$ and $21$. Commutativity is a rather special property!

The point applies to linear maps too. Even if we restrict ourselves to square matrices of a fixed size, so that every product is again a square matrix of that size, we have no reason to expect commutativity.

Once we identify matrices with maps, we can study a lot of matrix questions by looking at the maps instead. We could discuss *injections*, *surjections*, and *bijections* and relate them to *column rank*, *row rank*, and *rank*. Today I’m interested in multiplication, so I’ll skip rank.

A square matrix has a multiplicative inverse, the *inverse matrix*, precisely when it has full rank, or equivalently when its determinant differs from $0$. This just says that the linear map is bijective. To sound a little fancier, it’s a *linear isomorphism*. It preserves the vector space structure and in particular the dimension. Compose as many linear isomorphisms as you like and you still have one. In matrix terms, products of invertible square matrices stay full rank and retain a nonzero determinant.

So we collect all square matrices whose determinants differ from $0$ and whose order is $n$, equip the set with ordinary matrix multiplication, and obtain the *general linear group* $\GL(n)$.

Wonderful. What’s a **group**?

## Groups and Multiplication

Groups are among the central ideas of modern algebra. They’re lesson one in abstract algebra (possibly lesson two if you start with sets), and they turn up in almost every familiar algebraic structure. First, though, an old joke.

### Addition in a French Primary School

It’s a chestnut, but we really can start with a French schoolchild’s math lesson. The influence of Bourbaki gave rise to this joke.

> A passerby asks a child, “What’s 2 + 3?” “I don’t know.”
>
> “Well then, what’s 3 + 2?” “I don’t know.”
>
> “What?! What do they teach you? What *do* you know?” “I know 2 + 3 equals 3 + 2, because the integers under addition form an abelian group.”

French children don’t actually learn it that way (at least these days), but the integers under addition really do form an abelian group. How does that fit our problem? Matrix multiplication generally doesn’t give us an abelian group. But what *is* a group? Why do square matrices with determinant different from $0$ and order $n$ get a new name just because we equip them with *multiplication*? Let’s see~

### The Definition of a Group

> [!DEF]Group
>
> Let $G$ be a nonempty set and $\cdot: G\times G\to G$ a map satisfying the following conditions.
>
> 1. The map satisfies $$\forall g,h,k\in G,\; \cdot(g,\cdot(h,k)) = \cdot(\cdot(g,h),k);$$
> 2. In $G$ there is a distinguished element $e\in G$ such that $$\forall g \in G,\; \cdot(g,e) = \cdot(e,g) = g;$$
> 3. For each element of $G$, say $g$, there is an element $h$ such that $$\cdot(g,h) = \cdot(h,g) = e.$$
>
> We call $G$ together with this map a **group**. We abbreviate $\cdot(g,h)$ to $g\cdot h$ or simply $gh$ and call the operation **multiplication**. The distinguished element $e$ is the **identity** (or **unit**). If $gh = e$, we call $h$ the **inverse** of $g$ and write it as $g^{-1}$. The product of $n$ copies of $g$ is written $g^n$. When needed, we denote the identity by $\vect{1}_G$ or simply $\vect{1}$.

A bit much? Start with a set $G$ and define multiplication. The product of any two elements of $G$ must stay in the set (closure). Multiplication must be associative. There must be an identity that leaves every element unchanged on multiplication, and every element must have an inverse that multiplies with it to give the identity. The favorite example in abstract algebra is our old friend the integers $\Z$ under ordinary **addition**.

Hang on, didn’t we call it multiplication? Why addition now? For one thing, we’re getting the history backwards. People knew about addition, integers, and other mathematical structures long before they came up with groups. For another, we do often call the binary operation on a certain kind of group addition. We’ll meet these **commutative groups**, also called **abelian groups** in honor of a great mathematician, shortly.

### The General Linear Group

Back to linear algebra. Let’s check whether square matrices with determinant different from $0$ and order $n$ form a group under matrix multiplication.

1. Closure. Multiplying square matrices of order $n$ gives another square matrix of order $n$. Each determinant differs from $0$, so by $\det AB = \det A \det B$ the determinant of the product also differs from $0$. Matrix multiplication is associative as well, just like composition.
2. Identity. Multiplying by the familiar identity matrix $I$ on either side leaves a matrix unchanged. This follows easily from the definition of multiplication.
3. Inverses. Every element of $\GL(n)$ has determinant different from $0$, so it has an inverse. For the full proof we’d have to go back to linear algebra.

We arrive at the following definition.

> [!DEF]General Linear Group
>
> All square matrices of order $n$ with nonzero determinant form the **general linear group** under ordinary matrix multiplication, written $\GL(n)$ or $\GL_n$.

We can now study part of square matrix multiplication (the part with determinant different from $0$) inside the general linear group.

### The Identity Is Unique

After all that groundwork we can finally get back to my spectacularly irrelevant answer. In matrix algebra the identity is unique, though that’s not obvious and requires proof.

Indeed, the definition doesn’t say that the identity is unique. We deduce it from the definition, also known as the group axioms. Let’s write out the theorem and proof.

> [!THM]
>
> A group $G$ has exactly one identity.

> [!PROOF]
>
> **Existence.** By definition.
>
> **Uniqueness.** In $G$, suppose that $e_1,e_2\in G$ are both identities of $G$. Since $e_1$ is an identity, by definition
> $$e_1 e_2 = e_2,$$
> And since $e_2$ is an identity,
> $$e_1 e_2 = e_1.$$
> Hence $e_2 = e_1 e_2 = e_1$, so $e_1 = e_2$. There is only one identity in $G$. Any other candidate equals it.

So uniqueness really does take a little work, at least in the sense that it needs proving. The result carries over to square matrix multiplication.

But what does that have to do with the question? It said nothing about uniqueness of the identity. Wasn’t that an $A^{-1}$ up there? That brings up another question. Is the inverse of a group element unique?

### Unique Inverses and My Hilarious Answer…

That isn’t obvious either. Once again the definition makes no demand for uniqueness. We have to derive it from the group axioms. Let’s do that too.

> [!THM]
>
> In a group $G$, every element $g\in G$ has exactly one inverse.

> [!PROOF]
>
> **Existence.** By definition.
>
> **Uniqueness.** In $G$, let $g,h_1,h_2\in G$ satisfy $g h_1 = h_1 g = e$ and $g h_2 = h_2 g = e$. By associativity,
>
> $$ h_2 g h_1 = e h_1 = h_2 e,$$
>
> By the definition of the identity, $h_1 = h_2$. Thus the two inverses of $g$ coincide, giving $h_1 = h_2 = g^{-1}$.

So inverses really are unique too. But what does *that* have to do with the original question? Where did I misread it?

Does $A = A^{-1}$ imply $A = I$? Look, all the ingredients of both theorems are right there! We have the inverse of a group element and the identity. Each is unique, so surely *uniqueness makes them equal!* And look how similar these two equations in the group definition are, $g g^{-1} = g^{-1} g$ and $g e = e g$!

Folks, this is what happens when you don’t read the question carefully. The AI immediately came up with a counterexample too. The one-by-one matrix $(-1)$ is its own inverse but isn’t the identity. After all, if an integer squares to $1$, we know at once that it must be $\plusmn 1$.

But try addition. If an integer $a$ satisfies $ a = - a$, then $a$ must be $0$. WHY?! What does addition bring to the table?

## Rediscovering Addition

To find out what addition gives us, we must first rediscover addition. In the language of groups, I mean.

### Abelian Groups, Multiplication, and Addition

Let’s have those definitions already!

> [!DEF]Abelian Group
>
> Suppose that in a group $A$, every pair of elements $a,b\in A$ satisfies
>
> $$a b = b a,$$
>
> Then $A$ is an **abelian group** or **commutative group**.
>
> When convenient, we call the binary operation on an abelian group **addition**. We write the operation as $a+b$ and the identity as $\vect{0}_A$ or simply $\vect{0}$. The inverse of $a$ is $-a$. The sum of $n$ copies of $a$ is written $na$.

Here’s a little comparison of the two notations.

| Concept | Multiplicative | Additive |
| :--------: | :----------------: | :--------: |
| Binary operation | $x\cdot y$ or $xy$ | $x + y$ |
| Inverse of $x$ | $x^{-1}$ | $-x$ |
| Identity | $\vect{1}$ | $\vect{0}$ |
| $n$ copies | $x^n$ | $nx$ |

An abelian group doesn’t have to use additive notation. Switch when it’s convenient. Multiplicative notation is perfectly fine too.

Wait, *could we call integer multiplication addition too?!* At first blush you might think so. Leaving aside the question of inverses, we stick with the usual names for two reasons.

- Convention has its merits. Why swap the names of $3$ and $4$ just so you can claim that $1+2=4$?
- Suppose a set carries two binary operations. Under one, called addition, it forms an abelian group. The other, called multiplication, is associative, has an identity, and distributes over addition on both sides. We call this structure a *ring*.

Rings are everywhere in algebra. Addition and multiplication occur together so often that giving both the same name would get awkward fast.

<details>
<summary>A note on the definition of a ring</summary>

Multiplication in a ring differs from group multiplication in one respect. Multiplicative inverses need not exist. The set with multiplication alone forms a *monoid*. (Yes, even the identity is optional in a *semigroup*.) I suspect one reason for defining rings this way was to make the integers $\Z$ a suitable object of algebraic study…

Some authors would call what I’ve defined a *unital ring*. Under their convention, a general *ring* needn’t have a multiplicative identity, so multiplication need only give a semigroup. Still, most of the time we’ll want an identity…
</details>

### Integer Addition and Multiplication

Why does integer addition have this curious property that if $a$ equals its additive inverse, then $a=0$, while multiplication has no such luck? The dullest and most direct answer might be that there’s no special reason.

We’re really solving $2a = 0$ and $a^2 = 1$. Here we can just solve them by *brute force* and then study the property we’ve observed. It goes by the name of *torsion* (feeling twisted yet?). If combining a nonidentity element with itself once, as in $a+a = 2a$ or $aa = a^2$, gives the identity, we call it a *$2$-torsion* element. If combining $n$ copies gives the identity, we call it *$n$-torsion*. A group with no nontrivial $n$-torsion for any positive integer n is torsion-free.

So perhaps our best explanation is that the additive group $\Z$ is torsion-free, while the group of units of the integers $\Z^\times = {1, -1}$ contains the $2$-torsion element $-1$. Talk about putting the cart before the horse…

*Torsion* also extends to more elaborate structures such as *modules*, where we ask whether multiplying an element by a nonzero scalar can give zero. I’ll leave that for another day.

### Matrix Addition, Matrix Multiplication, and Involutions

Back to square matrices, or $\GL_n$. Unfortunately, ordinary addition doesn’t work on $\GL_n$. The zero matrix $O$ is missing from $\GL_n$ (its determinant is zero). If we allow all real square matrices of order $n$, then $A = -A$ implies $A = O$, since matrix addition works entry by entry and we’re back to adding real numbers. But $A^2 = A A = I$ needn’t imply $A = I$. The solutions are called *involutory matrices*.

An involutory matrix clearly belongs to $\GL_n$. More interestingly, *every real involutory matrix is diagonalizable*. You can prove this using the minimal polynomial or by constructing auxiliary matrices. That’s a bit involved, so I’ll skip it. By diagonalizability, any involutory matrix $A$ satisfies

$$ A = P^{-1}\Lambda P, $$

where $\Lambda$ is diagonal. Since $A^{2} = I$, we get

$$ A^2 = P^{-1}\Lambda^2 P = I,$$

It follows that $\Lambda^2 = I$. Every eigenvalue of an involutory matrix is either $1$ or $-1$. In a way, we’ve come right back to $1$ and $-1$.

## Afterword

My friend’s question got a rather unsatisfying answer… This post fizzled out a little whichever way you look at it. I misunderstood the question, made a fool of myself several times, and found surprisingly little to dig into in between. All I did was repeat the definition of a group, tell a strange joke, and “rediscover” addition.

Still, I learned quite a bit writing it. I revisited the proofs of uniqueness for identities and inverses, met *involutory matrices* for the first time, and found *torsion* just as new and exciting (though modules might be a better place to discuss it).

The biggest lesson? Read the question carefully. The havoc you can wreak by skipping that step! As always, stay healthy, may work go smoothly, and happy problem solving~!
