---
title: "Continuum Mechanics Notes I"
description: Stress and strain
date: 2026-11-30
categories:
- Mathematics
- Phase Field
tags:
- Mechanics
- Stress
- Strain
- Note
image: /images/Nev-Alice-3.jpg
imageObjectPosition: "center 8%"
math: true
comments: true
---

*In phase-field simulations we often need to couple our model to mechanics. My linear algebra notes were taking forever to get there, so let’s fast-forward straight to continuum mechanics (heh).*

*Another song by [Diao ye zong (RD-Sounds)](http://www.rd-sounds.com/) today, **月光照らすはシリアルキラー** from the album 宴. It’s got a hint of jazz to it. Love it! The header is another AI illustration by [**Neve_AI**](https://x.com/Neve_AI). Adorable~*

{{<music auto="https://music.163.com/#/song?id=850787" loop="none">}}

---

## Continuum Mechanics

Mechanics is an ancient and profound subject, and there’s no getting around it in engineering. Once we’ve studied point particles and allowed for rotation in rigid body mechanics, a natural next step is to ask what happens *inside* a material. That takes us into solid and fluid mechanics. Solid mechanics in particular is a major branch of classical mechanics. In materials science we often treat a material as a continuous medium and assume that the quantities describing it vary continuously. This idealization gives us the framework of *continuum mechanics*.

Every theory starts with assumptions. Let’s collect ours here, since the definitions and proofs to come will rely on them. In effect, they’ll serve as our axioms.

### Basic Assumptions of Continuum Mechanics

We’ll start with four conservation laws.

- Conservation of mass
- Conservation of energy
- Conservation of linear momentum
- Conservation of angular momentum

Simple assumptions, but they do a remarkable amount of work. The last two deserve a closer look. In Newtonian particle mechanics we write them as follows.

$$
\frac{\dd}{\dd t} \sum_i m_i \vect{v_i} = 0;\quad
\frac{\dd}{\dd t} \sum_i \vect{x_i} \times m_i \vect{v_i} = 0,
$$

Here $t$ is time, $m_i$ is the mass of particle $i$, $\vect{v_i}$ its velocity, and $\vect{x_i}$ its position vector. Angular momentum requires a reference point or axis. Here we take moments about the origin $\vect{O}$ of our reference frame. Moving from particles to a continuum means accounting for forces both within the material and on it from outside, so we’ll need to rewrite these equations. First, a few mathematical tools and basic concepts.

## Mathematical Tools

Continuum mechanics depends heavily on how we describe positions in space and the geometry of material bodies. We’ll borrow a few tools from differential geometry and tensor algebra.

### The Einstein Summation Convention

We spend a lot of time multiplying terms and adding the products. Albert Einstein introduced a convention that makes such sums much easier to write in index notation. Take matrix multiplication, for example.

$$ \mat{A}\vect{x} = \sum_j A_{ij}x_j, $$

Under the summation convention this becomes

$$ A_{ij}x_j, $$

When $j$ appears twice in a term, we sum over $j$. In continuum mechanics we work almost exclusively in three dimensions, so the sum runs from $1$ to $3$. We now have to choose indices with care. The payoff is that each factor is a component of a vector, matrix, or tensor. Components are scalars, so their products commute. What we can’t freely rearrange is the indices. Their placement carries all the information about noncommutativity.

We’ll use this convention mainly for tensors.

### Tensors

I’ll leave the question of what a tensor *is* to linear and tensor algebra. For our purposes, a zeroth-order tensor is a scalar, a first-order tensor is a familiar three-dimensional vector, and we represent a second-order tensor by a $3\times 3$ matrix. Later we’ll meet fourth-order tensors, which you can picture as large $3\times 3\times 3\times 3$ arrays.

Two special objects will come in handy, the Kronecker delta $\delta_{ij}$ and the Levi-Civita symbol $\epsilon_{ijk}$.

- The Kronecker delta is a second-order tensor. It equals $1$ when the two indices coincide and $0$ otherwise.
- The Levi-Civita symbol has three indices. If any two of $ijk$ coincide it vanishes, giving $0$. Otherwise it gives $-1$ for an odd permutation and $1$ for an even one.

Parity comes from counting swaps. Start with $123$. We’ve made $0$ swaps, an even number, so this permutation is even. Swap two entries to get, say, $213$. We’ve made $1$ swap, so this permutation is odd. For the indices $123$, the even permutations are $123, 312, 231$ and the odd ones are $213, 132, 321$.

We’ll use both symbols later.

### Tensor Products and Contractions

We can add tensors of the same shape component by component. Multiplication is more interesting. The question is which indices to contract, or in other words, where to apply the Einstein convention.

Contracting adjacent indices is usually called a *dot product*. For second-order tensors, $\mat{A}\cdot \mat{B}$ has components $A_{ij}B_{jk}$. We can define two double contractions, $\mat{A}:\mat{B}$ with components $A_{ij} B_{ij}$ and $\mat{A}\cdotp\cdotp\mat{B}$ with components $A_{ij}B_{ji}$. For a single contraction we often omit the dot and just put the tensors next to each other. I find this notation deeply, profoundly evil, but so many books and papers use it that I surrender… Some authors even leave out the double dot and rely on context. Please don’t. I’ll say no more.

For first-order tensors we can define a cross product. Given $\vect{a}$ and $\vect{b}$, the cross product $\vect{a}\times\vect{b}$ has components $\epsilon_{ijk}a_j b_k$. Cross products also extend to higher-order tensors, though then we’d need to discuss which indices to contract.

Since first-order tensors are vectors, we can take inner products. For a vector with itself we write $\vect{a}\t\vect{a}$, where $\cdot\t$ denotes transposition. Transposing a vector makes no visible difference in the index notation we’re using. I’ll keep the transpose to show how to calculate the inner product, since *strictly speaking we need a metric tensor and a distinction between upper and lower indices, which we’re setting aside for now*.

Finally, any two tensors admit an outer product with no contractions at all. This is also called the tensor product, denoted by $A\otimes B$. We won’t need it much, so I’ll skip the index form.

In short, products written in compact tensor notation can be ambiguous. When in doubt, write out the indices. We’ll see ordinary contractions, contractions involving the Levi-Civita symbol, and products with no contraction.

### Differentiating Tensors with Respect to Coordinates

For bookkeeping we can treat the spatial differential operator $\nabla$ as a tensor in its own right, with components $\partial_i$. Gradient, curl, and divergence then correspond to different rules for combining indices.

- Gradient. Take an outer product. For a first-order tensor field $\vect{a}$, the gradient $\nabla\vect{a}$ has components $\partial_j a_i$. This gives a second-order tensor $A_{ij}$, with the derivative in the *second* index.
- Divergence. Take a dot product, contracting the last index of the tensor. For a second-order field $\mat{A}$, the divergence $\nabla\cdot\mat{A}$ has components $\partial_j A_{ij}$.
- Curl. Take a cross product. For a tensor field $\mat{A}$, the curl $\nabla\times\mat{A}$ has components $\epsilon_{ijk}\partial_j A_{kl}$.

## Surface Forces and Body Forces

Every day we exert and experience all sorts of forces. In continuum mechanics we divide them into *surface forces* and *body forces* according to where they act. A surface force acts across a surface, which may be an internal cut as well as an exterior boundary. A body force acts throughout a three-dimensional region. Curiously, most forces we encounter in daily life are surface forces. Only a handful of familiar examples are body forces. Let’s take a closer look.

### Surface Forces

Think of pushing or pulling a door, holding a bowl of rice (~~spare some change?~~), kicking a ball, or propping yourself up on your hands (?). On a larger scale, consider a building carrying a load, the buoyancy of a ship, or the thrust on a piston in an engine. These are all surface forces. They act on a surface of the body under consideration, without acting directly throughout its interior.

We usually write $\vect{t}$ for the surface force per unit area, or *traction*. Even the name suggests the familiar act of pulling. Its units are $\mathrm{N}/\mathrm{m}^2$. Imagine cutting the body into two parts. The newly exposed surfaces carry equal and opposite tractions, so when we put the parts back together the resultant of the pair is $0$.

At a point inside the material, the traction depends on how we cut through the point. Locally, what distinguishes one cut from another is the surface normal at that point. We therefore treat $\vect{t}$ as a function of position and orientation.

$$ \vect{t} = \vect{t}(\vect{x},\vect{n}),$$

Here $\vect{x}$ is the position vector and $\vect{n}$ is the unit normal. We’ll sharpen this relationship later and uncover another familiar concept. I’ll keep you in suspense for now.

### Body Forces

Every time I see the Chinese term for “body force” I picture a red health bar in a video game… Here it means a force acting throughout a volume. Gravity is the most familiar example. Electromagnetic forces can also act as body forces. Beyond those it’s hard to think of many everyday examples. “Volume force” might be more descriptive, but let’s stick with “body force.”

As with traction, we work with a density. Write $\vect{b}$ for body force per unit volume, in $\mathrm{N}/\mathrm{m}^3$. Shrink a neighborhood around a material point. The limiting magnitude and direction of the body force density should be independent of how we approach the point. Traction, by contrast, depends on the normal. We can therefore write body force density as a function of position alone.

$$ \vect{b} = \vect{b}(\vect{x}), $$

The notation is the same as before.

With surface and body forces in hand, we’ve essentially specified the external forces on a continuum. Let’s use them to formulate the balances of linear and angular momentum.

## Conservation of Linear and Angular Momentum

We’ll start with linear momentum. It’s a little simpler.

### Balance of Linear Momentum

For a continuum we need to rebuild the momentum balance for a whole body. We’ll start with Newton’s second law in its original macroscopic form and express the result in terms of surface and body forces. The rate of change of momentum equals the resultant external force. For a material body at rest, the external forces consist of body forces and surface forces.

$$ F_{\mathrm{ext}} = \int_{\partial V} \vect{t} \,\dd A + \int_{V} \vect{b} \,\dd V, $$

The rate of change of the body’s momentum is

$$ \frac{\dd}{\dd t} \int_V \rho \vect{v} \,\dd V, $$

Here $\rho$ is the mass density and $\vect{v}$ the velocity field. Assume that density and velocity are continuous and that we may interchange differentiation and integration. Then

$$ \frac{\dd}{\dd t} \int_V \rho \vect{v} \,\dd V = \int_V ( \frac{\dd \rho}{\dd t}   \vect{v} + \frac{\dd \vect{v}}{\dd t}   \rho ) \,\dd V, $$

Assume further that density is independent of time. Denote the time derivative of velocity, the acceleration, by $\vect{a}$. This gives

$$ \frac{\dd}{\dd t} \int_V \rho \vect{v} \,\dd V = \int_V \rho \vect{a} \,\dd V, $$

Putting these expressions together and equating the rate of change of momentum to the resultant external force gives Newton’s second law in the form

$$ \int_V \rho \vect{a} \,\dd V =  \int_{\partial V} \vect{t} \,\dd A + \int_{V} \vect{b} \,\dd V, $$

This is the integral balance of linear momentum for a continuum.

I can almost hear you asking whether we can get rid of the integral signs. Yes, but there’s a snag. The traction integral runs over the boundary $\partial V$, while the other integrals run over $V$ itself. Before we can remove the integral signs together, we need to turn the integral over $\partial V$ into one over $V$. We’re still missing a key concept, so let’s come back to that.

First let’s look at angular momentum.

### Balance of Angular Momentum

The equation should look much like the linear momentum balance. In the absence of an external torque, the rate of change of total angular momentum is $0$. For a body subject to surface and body forces, with velocity field $\vect{v}$, we can write the rate of change of angular momentum about the origin $\vect{O}$ as

$$ \frac{\dd}{\dd t}\int_V \rho \vect{x} \times \vect{v} \, \dd V, $$

We’ve already defined all the symbols. Once again, interchange differentiation and integration and apply the product rule. Density is independent of time, the time derivative of position $\vect{x}$ is velocity $\vect{v}$, and the time derivative of velocity is acceleration $\vect{a}$. We obtain

$$ \frac{\dd}{\dd t}\int_V \rho \vect{x} \times \vect{v} \, \dd V = \int_V \rho \vect{v} \times \vect{v} \, \dd V + \int_V \rho \vect{x} \times \vect{a} \, \dd V,  $$

The cross product of a vector with itself is the zero vector $\vect{O}$, so this simplifies to

$$ \frac{\dd}{\dd t}\int_V \rho \vect{x} \times \vect{v} \, \dd V = \int_V \rho \vect{x} \times \vect{a} \, \dd V, $$

Next, write the torque about the same origin using the position vector $\vect{x}$.

$$ \int_{\partial V} \vect{x}\times \vect{t} \,\dd A + \int_V \vect{x}\times \vect{b}\,\dd V. $$

Equating the two expressions gives

$$ \int_V \rho \vect{x} \times \vect{a} \, \dd V = \int_{\partial V} \vect{x}\times \vect{t} \,\dd A + \int_V \vect{x}\times \vect{b}\,\dd V.$$

We’re back to the same problem. How do we remove the integral signs? More specifically, how do we turn the surface integral of traction into a volume integral? We’ll need an important concept and an important theorem, *stress* and *Cauchy’s stress theorem*.

## Cauchy’s Stress Theorem and Beyond

If you’ve studied mechanics of materials, you’ve probably met *stress*. You can think of it as a generalization of pressure. Later we’ll introduce *strain* and see how a linear relation between stress and strain can describe material behavior.

How should we define stress? Let’s start with a theorem and let the definition emerge from it. The theorem is the celebrated *Cauchy stress theorem*.

### Cauchy’s Stress Theorem and the Definition of Stress

Here it is.

> [!THM] Cauchy’s Stress Theorem
>
> At a fixed point inside a body, the traction $\vect{t}$ on a cut depends only on the unit normal $\vect{n}$ to that cut, and the dependence is linear.
>
> $$ \vect{t} = \stress(\vect{n}) = \stress \vect{n}.$$

The first equality says that $\vect{t}$ depends only on $\vect{n}$. Here $\stress$ is a map taking $\vect{n}$ as its sole argument. The second equality says that $\stress$ is a linear map, hence representable by a second-order tensor. We can therefore write $\stress \vect{n}$. This is the dot product $\stress \cdot \vect{n}$ with the dot omitted. No more suspense. We can now define *stress*.

> [!DEF] Cauchy Stress Tensor
>
> The second-order tensor $\stress$ in Cauchy’s stress theorem is called the Cauchy stress tensor.

Why the qualifier *Cauchy*? There are several ways to define stress, or to represent it in different settings. What we’ve just introduced is the classical Cauchy stress tensor.

Now, if that’s a theorem, we ought to be able to prove it. How?

### Proof of Cauchy’s Stress Theorem

We’ll need a diagram for this proof. (AI comes in handy yet again!)

![The tetrahedron in Cauchy’s stress theorem](cauchy-stress-theorem.png){width="50%"}

Consider a small tetrahedron inside the body. Place one vertex at the origin $O$ and the other three vertices $A, B, C$ on the coordinate axes. Three faces are perpendicular to the axes. The remaining face $ABC$ is inclined. Give face $ABC$ the unit normal $\vect{n}$. Denote the distance from the origin to $ABC$ by $h$ and the area of $ABC$ by $\dd A$. The areas of the three coordinate faces follow from the projections of $\vect{n}$ onto the axes and the area $\dd A$. Write $\dd A_{i} = n_i\dd A$, where $n_i$ is the component of the inclined face’s normal $\vect{n}$ along axis $i$. Finally, let tetrahedron $OABC$ have volume $\dd V$ and density $\rho$. Its mass is $\dd m = \rho \dd V$.

Now for the proof.

> [!PROOF] Cauchy’s Stress Theorem
> Consider the external forces on the tetrahedron. The traction on the inclined face is $\vect{t}^{(\vect{n})} \dd A$. The parenthesized superscript specifies the normal used to evaluate the traction. The other three faces carry tractions $\vect{t}^{(-\vect{e}_i)}\dd A_i = \vect{t}^{(-\vect{e}_i)}n_i \dd A$. By Newton’s third law, $\vect{t}^{(-\vect{e}_i)} = -\vect{t}^{(\vect{e}_i)}$. The resultant surface force on the tetrahedron is therefore
>
> $$ \int_{\partial V} \vect{t}\,\dd A = \vect{t}^{(\vect{n})} - \sum_{i} n_i \vect{t}^{(\vect{e}_i)} \dd A$$
>
> By the balance of linear momentum,
>
> $$ \int_V \rho \vect{a} \,\dd V =  \int_{\partial V} \vect{t} \,\dd A + \int_{V} \vect{b} \,\dd V,$$
>
> Substituting the body force and momentum of the tetrahedral element gives
>
> $$ \rho \vect{a}\,\dd V = \vect{t}^{(\vect{n})} - \sum_{i} n_i \vect{t}^{(\vect{e}_i)} \dd A + \vect{b}\,\dd V,$$
>
> Collecting the terms containing the volume element $\dd V$ on one side gives
>
> $$ (\rho \vect{a} - \vect{b})\,\dd V = \vect{t}^{(\vect{n})} - \sum_{i} n_i \vect{t}^{(\vect{e}_i)} \dd A.$$
>
> Now use the volume formula $\dd V = h \dd A / 3$ and cancel $\dd A$ on both sides to obtain
>
> $$ \frac{h}{3}(\rho \vect{a} - \vect{b}) = \vect{t}^{(\vect{n})} - \sum_{i} n_i \vect{t}^{(\vect{e}_i)}.$$
>
> Finally, let $h$ tend to $0$. The left-hand side tends to $\vect{0}$, so
>
> $$ \vect{t}^{(\vect{n})} = \sum_{i} n_i \vect{t}^{(\vect{e}_i)}.$$
>
> Thus the traction on a plane with normal $\vect{n}$ at a point inside the body is determined uniquely by the tractions on the three coordinate planes through that point. Each traction is a vector. In components we have
>
> $$ t^{(\vect{n})}_i = \sum_j t^{(\vect{e}_j)}_i n_j，$$
>
> Writing $t^{(\vect{e}_j)}_i$ as $\sigma_{ij}$ gives
>
> $$ \vect{t}^{(\vect{n})} = \stress\vect{n},$$
>
> This proves Cauchy’s stress theorem.

The key is the extra factor of $h$ in the volume element compared with the area element. The volume terms vanish faster than the surface terms. We also took Newton’s third law for granted. The corresponding relation for tractions can itself be proved by a similar argument. Choose a small cylinder this time. The extra factor of $h$ relating volume to base area lets us show that as the height tends to zero, the tractions on the two ends become equal and opposite. I’ll spare you the details.

There are many proofs of Cauchy’s stress theorem. A major motivation for alternative proofs is the lack of rigor in the limiting argument with the tiny tetrahedron. More recent proofs draw on tools such as measure theory and functional analysis to obtain more general results. I won’t pursue those here.

### Simplifying the Linear Momentum Balance

At last we can remove the integral signs from the balance of linear momentum. Substitute the theorem into the integral balance to obtain

$$
\int_V \rho \vect{a} \,\dd V =  \int_{\partial V} \stress\vect{n} \,\dd A + \int_{V} \vect{b} \,\dd V,
$$

Notice that the surface integrand now explicitly contains the normal vector. For vector fields we have the familiar Gauss divergence theorem.

$$ \int_{\partial V} \vect{v}\cdot\vect{n} \,\dd A =  \int_{V} \nabla \cdot \vect{v} \,\dd V $$

Is there a similar theorem for a linear map such as $\stress$? Yes! Here’s the divergence theorem for *tensor fields*, without proof.

> [!THM] Divergence Theorem
>
> On a three-dimensional open set $S$, for a sufficiently smooth second-order tensor field $\vect{T}$ and a regular boundary, we have
>
> $$ \int_{\partial S} \vect{Tn} \,\dd A = \int_{S} \nabla \cdot \vect{T} \,\dd V,$$
>
> In components,
>
> $$ \int_{\partial S} T_{ij}n_{j}\,\dd A = \int_{S} \partial_j T_{ij} \,\dd V.$$

Here $\vect{Tn}$ denotes the dot product $\vect{T}\cdot\vect{n}$. Applying the tensor divergence theorem to the linear momentum balance gives

$$ \int_V \rho \vect{a} \,\dd V =  \int_{V} \nabla \cdot \stress \,\dd V + \int_{V} \vect{b} \,\dd V, $$

Since the balance holds for arbitrary material subvolumes, we can now remove the integral signs.

$$ \rho \vect{a} = \nabla\cdot\stress + \vect{b},$$

In index notation this reads

$$ \rho a_i = \partial_j \sigma_{ij} + b_i. $$

### Angular Momentum and the Cauchy Stress Tensor

Let’s follow the same route for angular momentum.

$$ \int_V \rho \vect{x} \times \vect{a} \, \dd V = \int_{\partial V} \vect{x}\times \vect{t} \,\dd A + \int_V \vect{x}\times \vect{b}\,\dd V.$$

Applying Cauchy’s stress theorem gives

$$ \int_V \rho \vect{x} \times \vect{a} \, \dd V = \int_{\partial V} \vect{x}\times (\stress\vect{n}) \,\dd A + \int_V \vect{x}\times \vect{b}\,\dd V.$$

Focus on the traction term. How do we use the divergence theorem with a cross product in the way? Fortunately we can rearrange the integrand.

$$ \vect{x}\times(\stress\vect{n}) = (\vect{x}\times\stress) \vect{n},$$

The quantity in parentheses on the right is a new second-order tensor built from the position vector $\vect{x}$ and the Cauchy stress tensor $\stress$. Apply the divergence theorem to that whole tensor.

$$ \int_{\partial V} \vect{x}\times (\stress\vect{n}) \,\dd A = \int_{V} \nabla\cdot(\vect{x}\times\stress) \,\dd V $$

Substitute this back into the angular momentum balance and remove the integral signs to obtain

$$ \rho \vect{x} \times \vect{a} = \nabla\cdot(\vect{x}\times\stress) + \vect{x}\times \vect{b}.$$

This looks a lot like the linear momentum balance, except that we haven’t expanded the divergence. How do we take the divergence of a vector field crossed with a tensor field? Time to write out the components.

$$ \partial_l (\epsilon_{ijk}x_j \sigma_{kl}),$$

Here $\epsilon_{ijk}$ is our old friend the Levi-Civita symbol. Since $\epsilon_{ijk}$ is independent of position, we can pull it outside the derivative and expand the product.

$$ \epsilon_{ijk} (\partial_l x_j) \sigma_{kl} + \epsilon_{ijk}  x_j \partial_l \sigma_{kl},$$

The second term is the cross product of $\vect{x}$ with the divergence of $\stress$. Returning to tensor notation, we have

$$ \nabla\cdot(\vect{x}\times\stress) = \cvect{\epsilon}\colon(\tran{(\nabla\vect{x})} \stress) + \vect{x} \times \nabla\cdot\stress,$$

Let’s leave the first term on the right alone for a moment and see what happens. Substitute this expression into the local angular momentum balance. Gather the terms involving a cross product with the position vector on one side and put that mysterious leftover term on the other.

$$ \cvect{\epsilon}\colon(\tran{(\nabla\vect{x})} \stress) =  \rho \vect{x} \times \vect{a} - (\vect{x} \times \nabla\cdot\stress + \vect{x}\times \vect{b}), $$

Factoring out the cross product gives

$$ \cvect{\epsilon}\colon(\tran{(\nabla\vect{x})} \stress) = \vect{x}\times(\rho \vect{a} - \nabla\cdot\stress - \vect{b}).$$

Oh! The expression in parentheses looks just like the linear momentum balance! So it’s $\vect{0}$, and we get

$$ \cvect{\epsilon}\colon(\tran{(\nabla\vect{x})} \stress) = \vect{0}. $$

Finally, let’s expand this in index notation.

$$ \epsilon_{ijk} (\partial_l x_j) \sigma_{kl} = \epsilon_{ijk} \delta_{jl} \sigma_{kl} = \epsilon_{ijk} \sigma_{kj}.$$

Expand the Levi-Civita symbol for a fixed $i$, say $i = 1$. Whenever either $j$ or $k$ equals $1$, the Levi-Civita symbol equals $0$. We can omit those terms and keep only those in which $j$ and $k$ both differ from $1$. That leaves

$$ \epsilon_{1jk}\sigma_{jk} = \sigma_{23} - \sigma_{32} = 0$$

Hence $\sigma_{23} = \sigma_{32}$. The same argument gives $\sigma_{13} = \sigma_{31}$ and $\sigma_{12} = \sigma_{21}$. We can summarize all three in index notation.

$$ \sigma_{ij} = \sigma_{ji},$$

In other words, the Cauchy stress tensor is symmetric. That’s what the angular momentum balance tells us.

## Deformation and Strain Tensors

In continuum mechanics we often want to describe how a body deforms. The simplest starting point is the displacement of each material point. A more useful mathematical description comes from the *strain tensor*. Let’s start with displacement and work our way toward the meaning of strain.

### Displacement and the Deformation Gradient

Consider a material point $p$. At time $t = 0$ we label it $p_0$ and denote its position by $\vect{x}$. After deformation we label it $p_t$ and its position is $\vect{y}$. The displacement field $\vect{u}$ evaluated at $\vect{x}$ is therefore

$$\vect{u}(\vect{x}) = \vect{y} - \vect{x}.$$

Similarly, let a neighboring point $q$ move from its initial position $\vect{x}+\dd \vect{x}$ to $\vect{y}+\dd \vect{y}$. The displacement of $q$ is

$$\vect{u}(\vect{x} + \dd \vect{x}) = (\vect{y}+\dd \vect{y}) - (\vect{x}+\dd \vect{x}) = \vect{u}(\vect{x}) + (\dd \vect{y} - \dd \vect{x}).$$

Denote $\dd \vect{y} - \dd \vect{x}$ by $\dd \vect{u}$. Then $\vect{u}(\vect{x} + \dd \vect{x}) - \vect{u}(\vect{x}) = \dd\vect{u}$. Note that $\dd\vect{u}$ is the difference between two line elements, not a change in time. Here’s the whole process in one picture.

![A continuum before and after deformation](continuum-deformation.png){width="70%"}

Thanks to AI and [Wikipedia’s article on finite strain theory](https://en.wikipedia.org/wiki/Finite_strain_theory) for the figure. I’ve made a few changes to the original.

The displacement field $\vect{u}$ takes the original position field $\vect{x}$ to $\vect{y}$. How are the line element $\dd\vect{x}$ and the displacement difference $\dd\vect{u}$ related? From the definition of $\vect{u}$ we have

$$ \vect{y} = \vect{x} + \vect{u},$$

Take the total derivative of both sides with respect to $\vect{x}$.

$$ \frac{\dd\vect{y}}{\dd\vect{x}} = \mat{I} + \frac{\dd\vect{u}}{\dd\vect{x}},$$

Here $\mat{I}$ is the second-order identity tensor, represented by the familiar identity matrix. By the definition of the total differential,

$$ \dd\vect{y} = \frac{\dd\vect{y}}{\dd\vect{x}}\dd\vect{x} = (\mat{I} + \frac{\dd\vect{u}}{\dd\vect{x}})\dd\vect{x}, $$

Differentiation with respect to $\vect{x}$ here gives the gradient, so

$$ \dd\vect{y} = (\mat{I} + \nabla \vect{u})\dd\vect{x}, $$

Finally we obtain

$$ \dd\vect{u} = \nabla\vect{u}\,\dd\vect{x}.$$

We could also get this by expanding $\vect{u}(\vect{x} + \dd\vect{x})$ about $\vect{x}$ and dropping higher-order terms. The map relating $\dd\vect{y}$ to $\dd\vect{x}$ comes up so often that we give it a symbol, $\mat{F}$, and a name, the *deformation gradient tensor*.

> [!DEF] Deformation Gradient Tensor
>
> The derivative of the deformed position field $\vect{y}$ with respect to the reference position $\vect{x}$ is the deformation gradient tensor $\mat{F}$.
>
> $$ \mat{F} = \frac{\dd\vect{y}}{\dd\vect{x}} = \mat{I} + \nabla \vect{u}, $$
>
> Here $\vect{u}$ equals $\vect{y} - \vect{x}$. In index notation we have
>
> $$ F_{ij} = \delta_{ij} + \partial_j u_i. $$

The deformation gradient is central to continuum mechanics. It tells us how deformation transforms local line elements at each point in a body. But it doesn’t tell us at a glance how much the length of an element changes. A little more work brings us to another familiar concept, *strain*.

### Strain

Let’s compare the lengths of a line element before and after deformation. The inner product of a line element with itself gives its squared length. Using the notation from the last section, the change in squared length is

$$ \dd\vect{y}\t \dd\vect{y} - \dd\vect{x}\t\dd\vect{x} = (\mat{F}\dd\vect{x})\t  (\mat{F}\dd\vect{x}) - \dd\vect{x}\t\dd\vect{x} = \dd\vect{x}\t \mat{F}\t \mat{F}\dd\vect{x} - \dd\vect{x}\t\dd\vect{x}.$$

In the rightmost expression, factor out $\dd\vect{x}\t$ on the left and $\dd\vect{x}$ on the right.

$$ \dd\vect{y}\t \dd\vect{y} - \dd\vect{x}\t\dd\vect{x} =  \dd\vect{x}\t (\mat{F}\t \mat{F} - \mat{I}) \dd\vect{x}.$$

Substitute the definition of $\mat{F}$ into $\mat{F}\t \mat{F}$ and expand.

$$ \mat{F}\t \mat{F} =  (\mat{I} + \nabla \vect{u})\t (\mat{I} + \nabla \vect{u}) - \mat{I} = \mat{I} + \nabla \vect{u}\t + \nabla \vect{u} + \nabla \vect{u}\t\nabla \vect{u}.$$

Now look at $\nabla \vect{u}\t\nabla \vect{u}$. This term is quadratic and can be neglected for *sufficiently small displacement gradients*. Substituting the approximation back gives

$$ \dd\vect{y}\t \dd\vect{y} - \dd\vect{x}\t\dd\vect{x} = \dd\vect{x}\t (\nabla \vect{u}\t + \nabla \vect{u}) \dd\vect{x}.$$

We can now define *two* measures of strain.

> [!DEF] Green–Lagrange Strain Tensor
>
> Given the deformation gradient $\mat{F}$ at a material point, define the Green–Lagrange strain by
>
> $$ \mat{E} = \frac{1}{2} (\mat{F}\t\mat{F} - \mat{I}),$$
>
> Here $\mat{I}$ is the second-order identity tensor.

This strain tensor appears frequently in continuum mechanics. I’ll call it the GL strain tensor for short. When the deformation is small enough to neglect the quadratic term above, we obtain the familiar *infinitesimal strain tensor*.

> [!DEF] Infinitesimal Strain Tensor
>
> For a displacement field $\vect{u}$ with small gradients, define the infinitesimal strain tensor by
>
> $$ \strain = \frac{1}{2} (\nabla\vect{u}\t + \nabla\vect{u}).$$

You may be wondering why we divide by $2$. There’s some history here, but the easiest place to start is infinitesimal strain. Any second-order tensor $\vect{a}$ can be decomposed additively into its *symmetric part* $\sym \vect{a}$ and its *skew-symmetric part* $\asym \vect{a}$.

$$ \vect{a} = \sym \vect{a} + \asym \vect{a}, $$

Its symmetric part $\sym \vect{a}$ is precisely

$$ \sym\vect{a} = \frac{1}{2} (\nabla\vect{a}\t + \nabla\vect{a}).$$

So we can write the infinitesimal strain tensor as $\strain = \sym(\nabla \vect{u})$. Since GL strain must reduce to infinitesimal strain in the small-deformation limit, it naturally gets the same factor of one over $2$.

Both strain tensors are symmetric by construction.

## Stress and Strain

At last we have both stress and strain, arguably the two most important concepts in continuum mechanics. Let’s look at them side by side.

### Symmetry and Voigt Notation

Both stress and strain are symmetric second-order tensors. In three dimensions each is represented by a $3\times 3$ matrix, but symmetry leaves only $6$ independent components. In engineering calculations we often use Voigt notation to arrange the components of each tensor into a vector of dimension $6$.

$$ \stress = \begin{bmatrix}
    \sigma_{11}\\
    \sigma_{22}\\
    \sigma_{33}\\
    \sigma_{23}\\
    \sigma_{13}\\
    \sigma_{12}
\end{bmatrix} = \begin{bmatrix}
    \sigma_{1}\\
    \sigma_{2}\\
    \sigma_{3}\\
    \sigma_{4}\\
    \sigma_{5}\\
    \sigma_{6}
\end{bmatrix}, \qquad \strain = \begin{bmatrix}
    \varepsilon_{11}\\
    \varepsilon_{22}\\
    \varepsilon_{33}\\
    \varepsilon_{23}\\
    \varepsilon_{13}\\
    \varepsilon_{12}
\end{bmatrix} = \begin{bmatrix}
    \varepsilon_{1}\\
    \varepsilon_{2}\\
    \varepsilon_{3}\\
    \varepsilon_{4}\\
    \varepsilon_{5}\\
    \varepsilon_{6}
\end{bmatrix}.$$

This notation will come in handy when we discuss elastic constants in the next section.

### Elasticity and Elastic Moduli

Mechanical tests give us the concept of an *elastic limit*. Within the linear elastic regime the stress and strain satisfy the following constitutive relation.

$$ \stress = \mat{C} : \strain,$$

Here $\mat{C}$ is a fourth-order tensor characterizing the material. It goes by several names, including the *tensor of elastic moduli*, the *elasticity tensor*, and the *stiffness tensor*. In a one-dimensional tension test this relation reduces to the familiar Hooke’s law, with a single scalar modulus called *Young’s modulus*.

When a material passes its elastic limit but the total deformation remains small, we can split the strain additively into elastic and inelastic (here, plastic) parts.

$$\strain = \strain_e + \strain_p,$$

These are the *elastic strain* and *plastic strain*, respectively. The elastic strain still obeys the relation above, so for small deformations we can write

$$ \stress = \mat{C}:(\strain - \strain_p),$$

We call this the material’s *elastic constitutive law*.

Interestingly, the way we talk about *elasticity* here differs from everyday usage. In materials science we might be interested in a high elastic modulus, meaning high stiffness. In daily life we often mean how quickly something springs back after deformation, or simply how well it *bounces*. Drop a basketball and it may rebound quite high. Drop an iron ball and you might get a small dent in the ground (or a large one, depending on the ball) and very little bounce, unless the ball is tiny. In either setting the elastic modulus influences the response.

## Summary

We’ve introduced some basic concepts and mathematical tools of continuum mechanics and explored the balances of linear and angular momentum. Cauchy’s stress theorem gave us *stress*, and the angular momentum balance gave us its symmetry. Studying deformation led us to *strain* and the *deformation gradient tensor*. Finally, we saw how the *elastic moduli* relate stress and strain.

I’d really hoped to finish my linear algebra notes before starting this series. But I dug myself such a deep hole with linear algebra… For now I’ve had to put a few formulas on the table and build the mechanics directly on top of them. Plenty still needs explaining. What exactly is a tensor? Why can we relate tensors to linear maps and matrices? Why do transposes suddenly show up in the *inner product* and several other formulas? I hope these notes still hang together well enough to follow. Perhaps I’ll fill in the gaps bit by bit in the linear algebra series.

Honestly, I relied on AI for help with the derivations above. So many unexpected calculations and fine distinctions between terms cropped up while I was writing that I’d have had a hard time making progress without it. AI really is amazing. I did spend a lot of time puzzling this out myself, though. No AI slop here! If you spot mistakes, I hope you’ll bear with me.

Next time we’ll look at some properties of the elastic moduli, discuss *other* measures of stress, and ask what it means for stress and strain to be *work-conjugate*. That will lay the groundwork for the mechanics calculations to come.